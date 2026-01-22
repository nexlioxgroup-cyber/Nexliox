import { 
  Persona, 
  PersonaPrivacySettings, 
  PersonaFeedSettings, 
  PersonaInvisibleMode, 
  PersonaPermission,
  PersonaDashboard,
  PersonaSwitchRequest,
  PersonaSwitchLog
} from '../../domain/models/Persona';
import { Profile } from '../../domain/models/Profile';
import { PersonaType } from '../../domain/models/Persona';

export interface PersonaService {
  // Persona management operations
  createPersona(userId: string, name: string, handle: string, type: PersonaType, isDefault?: boolean): Promise<Persona>;
  getPersonaById(id: string): Promise<Persona | null>;
  getPersonaByUserIdAndHandle(userId: string, handle: string): Promise<Persona | null>;
  getPersonasByUserId(userId: string): Promise<Persona[]>;
  updatePersona(id: string, updates: Partial<Persona>): Promise<Persona>;
  deletePersona(id: string): Promise<void>;
  setDefaultPersona(userId: string, personaId: string): Promise<Persona>;
  activatePersona(id: string): Promise<Persona>;
  deactivatePersona(id: string): Promise<Persona>;

  // Privacy settings operations
  updatePersonaPrivacySettings(personaId: string, privacySettings: Partial<PersonaPrivacySettings>): Promise<Persona>;
  getPersonaPrivacySettings(personaId: string): Promise<PersonaPrivacySettings | null>;

  // Feed settings operations
  updatePersonaFeedSettings(personaId: string, feedSettings: Partial<PersonaFeedSettings>): Promise<Persona>;
  getPersonaFeedSettings(personaId: string): Promise<PersonaFeedSettings | null>;

  // Invisible mode operations
  setInvisibleMode(personaId: string, enabled: boolean): Promise<PersonaInvisibleMode>;
  isInvisibleMode(personaId: string): Promise<boolean>;

  // Permission operations
  grantPermission(personaId: string, permissionName: string): Promise<PersonaPermission>;
  revokePermission(personaId: string, permissionName: string): Promise<PersonaPermission>;
  hasPermission(personaId: string, permissionName: string): Promise<boolean>;
  getPersonaPermissions(personaId: string): Promise<PersonaPermission[]>;

  // Dashboard operations
  getPrivacyDashboard(userId: string, personaId: string): Promise<PersonaDashboard | null>;
  updatePrivacyDashboard(userId: string, personaId: string, permissions: Record<string, boolean>): Promise<PersonaDashboard>;

  // Persona switching operations
  switchPersona(switchRequest: PersonaSwitchRequest): Promise<PersonaSwitchLog>;
  getCurrentPersona(userId: string): Promise<Persona | null>;

  // Content isolation operations
  associateContentWithPersona(personaId: string, contentId: string, contentType: string, serviceName: string): Promise<void>;
  getPersonaContent(personaId: string, contentType?: string): Promise<any[]>;

  // Feed operations
  addToPersonaFeed(personaId: string, contentId: string, contentType: string): Promise<void>;
  getPersonaFeed(personaId: string, limit?: number): Promise<any[]>;
}