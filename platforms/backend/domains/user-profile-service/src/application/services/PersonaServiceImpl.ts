import { 
  Persona, 
  PersonaPrivacySettings, 
  PersonaFeedSettings, 
  PersonaInvisibleMode, 
  PersonaPermission,
  PersonaDashboard,
  PersonaSwitchRequest,
  PersonaSwitchLog,
  PersonaType
} from '../../domain/models/Persona';
import { Profile } from '../../domain/models/Profile';
import { ProfileVisibility } from '../../domain/models/PrivacyFlag';
import { PersonaService } from './PersonaService';
import { ProfileRepository } from '../../domain/repositories/ProfileRepository';
import { CacheService } from './CacheService';
import { MetricsService } from './MetricsService';
import { RateLimitService } from './RateLimitService';

export class PersonaServiceImpl implements PersonaService {
  private profileRepository: ProfileRepository;
  private cacheService: CacheService | null = null;
  private metricsService: MetricsService | null = null;
  private rateLimitService: RateLimitService | null = null;

  constructor(profileRepository: ProfileRepository) {
    this.profileRepository = profileRepository;
  }

  setCacheService(cacheService: CacheService): void {
    this.cacheService = cacheService;
  }

  setMetricsService(metricsService: MetricsService): void {
    this.metricsService = metricsService;
  }

  setRateLimitService(rateLimitService: RateLimitService): void {
    this.rateLimitService = rateLimitService;
  }

  async createPersona(userId: string, name: string, handle: string, type: PersonaType, isDefault: boolean = false): Promise<Persona> {
    // Validate inputs
    if (!userId || typeof userId !== 'string') {
      throw new Error('User ID is required and must be a string');
    }
    
    if (!name || typeof name !== 'string' || name.trim().length === 0) {
      throw new Error('Name is required and must be a non-empty string');
    }
    
    if (!handle || typeof handle !== 'string' || handle.trim().length === 0) {
      throw new Error('Handle is required and must be a non-empty string');
    }
    
    if (handle.length < 3 || handle.length > 30) {
      throw new Error('Handle must be between 3 and 30 characters');
    }

    // Check if user already has a default persona
    if (isDefault) {
      const existingPersonas = await this.getPersonasByUserId(userId);
      const hasDefault = existingPersonas.some(p => p.isDefault);
      if (hasDefault) {
        throw new Error('User already has a default persona');
      }
    }

    // Create the persona with default privacy settings
    const persona: Persona = {
      id: this.generateId(),
      userId,
      name,
      handle,
      type,
      isDefault,
      isActive: true,
      privacySettings: {
        searchVisibility: type !== PersonaType.ANONYMOUS,
        profileVisibility: type === PersonaType.PUBLIC ? ProfileVisibility.PUBLIC : 
                         type === PersonaType.CLOSE_CIRCLE ? ProfileVisibility.FOLLOWERS_ONLY : ProfileVisibility.PRIVATE,
        contactVisibility: type === PersonaType.PUBLIC ? ProfileVisibility.PUBLIC : 
                          type === PersonaType.CLOSE_CIRCLE ? ProfileVisibility.FOLLOWERS_ONLY : ProfileVisibility.PRIVATE,
        contentVisibility: type === PersonaType.PUBLIC ? ProfileVisibility.PUBLIC : 
                          type === PersonaType.CLOSE_CIRCLE ? ProfileVisibility.FOLLOWERS_ONLY : ProfileVisibility.PRIVATE,
        dataCollection: {
          location: true,
          deviceInfo: true,
          browsingHistory: type !== PersonaType.ANONYMOUS,
          interactionData: type !== PersonaType.ANONYMOUS
        },
        permissions: {}
      },
      feedSettings: {
        contentTypes: ['post', 'comment', 'reaction'],
        filters: {},
        sorting: 'chronological',
        visibility: type === PersonaType.PUBLIC ? 'public' : 
                   type === PersonaType.CLOSE_CIRCLE ? 'close_circle' : 'private'
      },
      createdAt: new Date(),
      updatedAt: new Date()
    };

    // Store persona in repository (this would be implemented in a new PersonaRepository)
    // For now, we'll just return the persona object
    // In a real implementation, we would save this to the database
    
    // Record metrics
    if (this.metricsService) {
      this.metricsService.incrementProfileUpdateCount();
    }

    return persona;
  }

  async getPersonaById(id: string): Promise<Persona | null> {
    // Try to get from cache first
    if (this.cacheService) {
      const cachedPersona = await this.cacheService.get<Persona>(`persona:id:${id}`);
      if (cachedPersona) {
        return cachedPersona;
      }
    }

    // In a real implementation, we would fetch from the database
    // For now, we'll return null
    const persona = null; // This would come from database query

    // Cache the persona for 5 minutes if found
    if (persona && this.cacheService) {
      await this.cacheService.set(`persona:id:${id}`, persona, 300);
    }

    return persona;
  }

  async getPersonaByUserIdAndHandle(userId: string, handle: string): Promise<Persona | null> {
    // Try to get from cache first
    if (this.cacheService) {
      const cachedPersona = await this.cacheService.get<Persona>(`persona:userId:${userId}:handle:${handle}`);
      if (cachedPersona) {
        return cachedPersona;
      }
    }

    // In a real implementation, we would fetch from the database
    // For now, we'll return null
    const persona = null; // This would come from database query

    // Cache the persona for 5 minutes if found
    if (persona && this.cacheService) {
      await this.cacheService.set(`persona:userId:${userId}:handle:${handle}`, persona, 300);
    }

    return persona;
  }

  async getPersonasByUserId(userId: string): Promise<Persona[]> {
    // Try to get from cache first
    if (this.cacheService) {
      const cachedPersonas = await this.cacheService.get<Persona[]>(`personas:userId:${userId}`);
      if (cachedPersonas) {
        return cachedPersonas;
      }
    }

    // In a real implementation, we would fetch from the database
    // For now, we'll return an empty array
    const personas: Persona[] = []; // This would come from database query

    // Cache the personas for 5 minutes if found
    if (personas.length > 0 && this.cacheService) {
      await this.cacheService.set(`personas:userId:${userId}`, personas, 300);
    }

    return personas;
  }

  async updatePersona(id: string, updates: Partial<Persona>): Promise<Persona> {
    // Get current persona
    const currentPersona = await this.getPersonaById(id);
    if (!currentPersona) {
      throw new Error('Persona not found');
    }

    // Validate updates
    if (updates.handle !== undefined) {
      if (typeof updates.handle !== 'string' || updates.handle.trim().length === 0) {
        throw new Error('Handle must be a non-empty string');
      }
      if (updates.handle.length < 3 || updates.handle.length > 30) {
        throw new Error('Handle must be between 3 and 30 characters');
      }
    }

    if (updates.name !== undefined) {
      if (typeof updates.name !== 'string' || updates.name.trim().length === 0) {
        throw new Error('Name must be a non-empty string');
      }
    }

    // Update the persona
    const updatedPersona: Persona = {
      ...currentPersona,
      ...updates,
      updatedAt: new Date()
    };

    // In a real implementation, we would save to the database
    // For now, we'll just return the updated object

    // Invalidate cache
    if (this.cacheService) {
      await this.cacheService.delete(`persona:id:${id}`);
      await this.cacheService.delete(`personas:userId:${currentPersona.userId}`);
    }

    // Record metrics
    if (this.metricsService) {
      this.metricsService.incrementProfileUpdateCount();
    }

    return updatedPersona;
  }

  async deletePersona(id: string): Promise<void> {
    // Get current persona to invalidate cache
    const currentPersona = await this.getPersonaById(id);
    
    // In a real implementation, we would delete from the database
    // For now, we'll just proceed with cache invalidation

    // Invalidate cache
    if (this.cacheService) {
      await this.cacheService.delete(`persona:id:${id}`);
      if (currentPersona) {
        await this.cacheService.delete(`personas:userId:${currentPersona.userId}`);
      }
    }

    // Record metrics
    if (this.metricsService) {
      this.metricsService.incrementProfileUpdateCount();
    }
  }

  async setDefaultPersona(userId: string, personaId: string): Promise<Persona> {
    // Get all personas for the user
    const personas = await this.getPersonasByUserId(userId);
    
    // Find the target persona
    const targetPersona = personas.find(p => p.id === personaId);
    if (!targetPersona) {
      throw new Error('Persona not found for user');
    }

    // Update all personas to not be default, then set the target as default
    const updatePromises = personas.map(persona => {
      if (persona.id === personaId) {
        return this.updatePersona(persona.id, { isDefault: true });
      } else if (persona.isDefault) {
        return this.updatePersona(persona.id, { isDefault: false });
      }
      return Promise.resolve(persona);
    });

    const updatedPersonas = await Promise.all(updatePromises);
    return updatedPersonas.find(p => p.id === personaId)!;
  }

  async activatePersona(id: string): Promise<Persona> {
    return await this.updatePersona(id, { isActive: true });
  }

  async deactivatePersona(id: string): Promise<Persona> {
    return await this.updatePersona(id, { isActive: false });
  }

  async updatePersonaPrivacySettings(personaId: string, privacySettings: Partial<PersonaPrivacySettings>): Promise<Persona> {
    // Get current persona
    const currentPersona = await this.getPersonaById(personaId);
    if (!currentPersona) {
      throw new Error('Persona not found');
    }

    // Update privacy settings
    const updatedPrivacySettings: PersonaPrivacySettings = {
      ...currentPersona.privacySettings,
      ...privacySettings
    };

    // Update the persona with new privacy settings
    const updatedPersona = await this.updatePersona(personaId, {
      privacySettings: updatedPrivacySettings
    });

    // Record metrics
    if (this.metricsService) {
      this.metricsService.incrementProfileUpdateCount();
    }

    return updatedPersona;
  }

  async getPersonaPrivacySettings(personaId: string): Promise<PersonaPrivacySettings | null> {
    const persona = await this.getPersonaById(personaId);
    return persona ? persona.privacySettings : null;
  }

  async updatePersonaFeedSettings(personaId: string, feedSettings: Partial<PersonaFeedSettings>): Promise<Persona> {
    // Get current persona
    const currentPersona = await this.getPersonaById(personaId);
    if (!currentPersona) {
      throw new Error('Persona not found');
    }

    // Update feed settings
    const updatedFeedSettings: PersonaFeedSettings = {
      ...currentPersona.feedSettings,
      ...feedSettings
    };

    // Update the persona with new feed settings
    const updatedPersona = await this.updatePersona(personaId, {
      feedSettings: updatedFeedSettings
    });

    return updatedPersona;
  }

  async getPersonaFeedSettings(personaId: string): Promise<PersonaFeedSettings | null> {
    const persona = await this.getPersonaById(personaId);
    return persona ? persona.feedSettings : null;
  }

  async setInvisibleMode(personaId: string, enabled: boolean): Promise<PersonaInvisibleMode> {
    // Get current persona
    const currentPersona = await this.getPersonaById(personaId);
    if (!currentPersona) {
      throw new Error('Persona not found');
    }

    // Update the persona's search visibility based on invisible mode
    await this.updatePersonaPrivacySettings(personaId, {
      searchVisibility: !enabled
    });

    // Create or update invisible mode record
    const invisibleMode: PersonaInvisibleMode = {
      id: this.generateId(),
      personaId,
      isEnabled: enabled,
      enabledAt: enabled ? new Date() : undefined,
      disabledAt: enabled ? undefined : new Date(),
      createdAt: new Date(),
      updatedAt: new Date()
    };

    // In a real implementation, we would save this to the database
    // For now, we'll just return the object

    // Record metrics
    // Record metrics
    if (this.metricsService) {
      this.metricsService.incrementProfileUpdateCount();
    }

    return invisibleMode;
  }

  async isInvisibleMode(personaId: string): Promise<boolean> {
    // In a real implementation, we would fetch from the database
    // For now, we'll check the privacy settings
    const privacySettings = await this.getPersonaPrivacySettings(personaId);
    return privacySettings ? !privacySettings.searchVisibility : false;
  }

  async grantPermission(personaId: string, permissionName: string): Promise<PersonaPermission> {
    // Get current persona
    const currentPersona = await this.getPersonaById(personaId);
    if (!currentPersona) {
      throw new Error('Persona not found');
    }

    // Update privacy settings to include the permission
    const updatedPrivacySettings = {
      ...currentPersona.privacySettings,
      permissions: {
        ...currentPersona.privacySettings.permissions,
        [permissionName]: true
      }
    };

    await this.updatePersona(personaId, {
      privacySettings: updatedPrivacySettings
    });

    // Create permission record
    const permission: PersonaPermission = {
      id: this.generateId(),
      personaId,
      permissionName,
      isGranted: true,
      grantedAt: new Date(),
      createdAt: new Date(),
      updatedAt: new Date()
    };

    // In a real implementation, we would save this to the database
    // For now, we'll just return the object

    // Record metrics
    if (this.metricsService) {
      this.metricsService.incrementProfileUpdateCount();
    }

    return permission;
  }

  async revokePermission(personaId: string, permissionName: string): Promise<PersonaPermission> {
    // Get current persona
    const currentPersona = await this.getPersonaById(personaId);
    if (!currentPersona) {
      throw new Error('Persona not found');
    }

    // Update privacy settings to remove the permission
    const updatedPrivacySettings = {
      ...currentPersona.privacySettings,
      permissions: {
        ...currentPersona.privacySettings.permissions,
        [permissionName]: false
      }
    };

    await this.updatePersona(personaId, {
      privacySettings: updatedPrivacySettings
    });

    // Create or update permission record
    const permission: PersonaPermission = {
      id: this.generateId(),
      personaId,
      permissionName,
      isGranted: false,
      revokedAt: new Date(),
      createdAt: new Date(),
      updatedAt: new Date()
    };

    // In a real implementation, we would save this to the database
    // For now, we'll just return the object

    // Record metrics
    if (this.metricsService) {
      this.metricsService.incrementProfileUpdateCount();
    }

    return permission;
  }

  async hasPermission(personaId: string, permissionName: string): Promise<boolean> {
    const privacySettings = await this.getPersonaPrivacySettings(personaId);
    return privacySettings ? !!privacySettings.permissions[permissionName] : false;
  }

  async getPersonaPermissions(personaId: string): Promise<PersonaPermission[]> {
    const privacySettings = await this.getPersonaPrivacySettings(personaId);
    if (!privacySettings) {
      return [];
    }

    // Convert privacy settings permissions to PersonaPermission objects
    const permissions: PersonaPermission[] = [];
    for (const [permissionName, isGranted] of Object.entries(privacySettings.permissions)) {
      permissions.push({
        id: this.generateId(),
        personaId,
        permissionName,
        isGranted,
        createdAt: new Date(),
        updatedAt: new Date()
      });
    }

    return permissions;
  }

  async getPrivacyDashboard(userId: string, personaId: string): Promise<PersonaDashboard | null> {
    // Get persona to verify it belongs to the user
    const persona = await this.getPersonaById(personaId);
    if (!persona || persona.userId !== userId) {
      return null;
    }

    // Create dashboard from persona's privacy settings
    const dashboard: PersonaDashboard = {
      id: this.generateId(),
      userId,
      personaId,
      permissions: persona.privacySettings.permissions,
      lastAccessTimestamps: {}, // This would come from actual access logs
      activeDataIngestion: this.getActiveDataIngestion(persona.privacySettings),
      createdAt: persona.createdAt,
      updatedAt: persona.updatedAt
    };

    return dashboard;
  }

  async updatePrivacyDashboard(userId: string, personaId: string, permissions: Record<string, boolean>): Promise<PersonaDashboard> {
    // Get persona to verify it belongs to the user
    const persona = await this.getPersonaById(personaId);
    if (!persona || persona.userId !== userId) {
      throw new Error('Persona not found or does not belong to user');
    }

    // Update privacy settings with new permissions
    const updatedPrivacySettings = {
      ...persona.privacySettings,
      permissions
    };

    await this.updatePersona(personaId, {
      privacySettings: updatedPrivacySettings
    });

    // Create updated dashboard
    const dashboard: PersonaDashboard = {
      id: this.generateId(),
      userId,
      personaId,
      permissions,
      lastAccessTimestamps: {}, // This would come from actual access logs
      activeDataIngestion: this.getActiveDataIngestion(updatedPrivacySettings),
      createdAt: persona.createdAt,
      updatedAt: new Date()
    };

    // Record metrics
    if (this.metricsService) {
      this.metricsService.incrementProfileUpdateCount();
    }

    return dashboard;
  }

  async switchPersona(switchRequest: PersonaSwitchRequest): Promise<PersonaSwitchLog> {
    // Validate the request
    if (!switchRequest.userId || !switchRequest.toPersonaId) {
      throw new Error('User ID and target persona ID are required for persona switch');
    }

    // Check if the user has access to the target persona
    const targetPersona = await this.getPersonaById(switchRequest.toPersonaId);
    if (!targetPersona || targetPersona.userId !== switchRequest.userId) {
      throw new Error('Target persona not found or does not belong to user');
    }

    // Create switch log
    const switchLog: PersonaSwitchLog = {
      id: this.generateId(),
      userId: switchRequest.userId,
      fromPersonaId: switchRequest.fromPersonaId,
      toPersonaId: switchRequest.toPersonaId,
      timestamp: switchRequest.timestamp,
      source: switchRequest.source
    };

    // In a real implementation, we would save this to the database
    // For now, we'll just return the object

    // Record metrics
    if (this.metricsService) {
      this.metricsService.incrementProfileUpdateCount();
    }

    return switchLog;
  }

  async getCurrentPersona(userId: string): Promise<Persona | null> {
    // Get all personas for the user
    const personas = await this.getPersonasByUserId(userId);
    
    // Return the default persona, or the first active persona if no default exists
    return personas.find(p => p.isDefault && p.isActive) || 
           personas.find(p => p.isActive) || 
           null;
  }

  async associateContentWithPersona(personaId: string, contentId: string, contentType: string, serviceName: string): Promise<void> {
    // Get current persona to verify it exists
    const persona = await this.getPersonaById(personaId);
    if (!persona) {
      throw new Error('Persona not found');
    }

    // In a real implementation, we would save this association to the database
    // For now, we'll just return

    // Record metrics
    if (this.metricsService) {
      this.metricsService.incrementProfileUpdateCount();
    }
  }

  async getPersonaContent(personaId: string, contentType?: string): Promise<any[]> {
    // Get current persona to verify it exists
    const persona = await this.getPersonaById(personaId);
    if (!persona) {
      throw new Error('Persona not found');
    }

    // In a real implementation, we would fetch content from the database
    // For now, we'll return an empty array
    return [];
  }

  async addToPersonaFeed(personaId: string, contentId: string, contentType: string): Promise<void> {
    // Get current persona to verify it exists
    const persona = await this.getPersonaById(personaId);
    if (!persona) {
      throw new Error('Persona not found');
    }

    // In a real implementation, we would add the content to the persona's feed in the database
    // For now, we'll just return

    // Record metrics
    if (this.metricsService) {
      this.metricsService.incrementProfileUpdateCount();
    }
  }

  async getPersonaFeed(personaId: string, limit: number = 50): Promise<any[]> {
    // Get current persona to verify it exists
    const persona = await this.getPersonaById(personaId);
    if (!persona) {
      throw new Error('Persona not found');
    }

    // In a real implementation, we would fetch the feed from the database
    // For now, we'll return an empty array
    return [];
  }

  private generateId(): string {
    // Generate a UUID v4
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
      const r = Math.random() * 16 | 0;
      const v = c == 'x' ? r : (r & 0x3 | 0x8);
      return v.toString(16);
    });
  }

  private getActiveDataIngestion(privacySettings: PersonaPrivacySettings): string[] {
    const activeIngestion: string[] = [];
    
    if (privacySettings.dataCollection.location) {
      activeIngestion.push('location');
    }
    
    if (privacySettings.dataCollection.deviceInfo) {
      activeIngestion.push('device_info');
    }
    
    if (privacySettings.dataCollection.browsingHistory) {
      activeIngestion.push('browsing_history');
    }
    
    if (privacySettings.dataCollection.interactionData) {
      activeIngestion.push('interaction_data');
    }
    
    return activeIngestion;
  }
}