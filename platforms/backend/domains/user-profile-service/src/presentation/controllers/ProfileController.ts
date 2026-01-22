import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { ProfileService } from '../../application/services/ProfileService';
import { Profile, KYCRequest, PayoutAccount, PersonaType } from '../../domain/models/Profile';
import { ProfileVisibility } from '../../domain/models/PrivacyFlag';

interface ProfileCreateRequest {
  userId: string;
  handle: string;
  displayName: string;
  bio: string;
}

interface ProfileUpdateRequest {
  displayName?: string;
  bio?: string;
  avatarRef?: string;
  privacyFlags?: {
    searchVisibility?: boolean;
    profileVisibility?: 'public' | 'followers_only' | 'private';
    contactVisibility?: 'public' | 'followers_only' | 'private';
  };
}

interface KYCSubmitRequest {
  providerId: string;
  kycLevel?: 'level_1' | 'level_2' | 'level_3'; // Add optional KYC level
}

interface PayoutAccountRequest {
  encryptedAccountDataRef: string;
  accountType: string;
}

interface PreferencesUpdateRequest {
  language?: string;
  timezone?: string;
  notificationSettings?: {
    email: boolean;
    push: boolean;
    sms: boolean;
  };
  theme?: 'light' | 'dark';
}

export class ProfileController {
  private profileService: ProfileService;

  constructor(profileService: ProfileService) {
    this.profileService = profileService;
  }

  async registerRoutes(fastify: FastifyInstance) {
    // Get profile by ID
    fastify.get('/profiles/:id', async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
      try {
        const profile = await this.profileService.getProfileById(request.params.id);
        if (!profile) {
          return reply.status(404).send({ error: 'Profile not found' });
        }
        return reply.send(profile);
      } catch (error) {
        request.log.error(error);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });

    // Persona management routes
    // Create a new persona for the user
    fastify.post('/personas', { 
      preHandler: async (request: FastifyRequest, reply: FastifyReply) => {
        try {
          const authHeader = request.headers.authorization;
          
          if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return reply.status(401).send({ error: 'Missing or invalid authorization header' });
          }
          
          // Extract user ID from JWT token
          const token = authHeader.substring(7);
          // For now, we'll use a placeholder - in a real implementation, this would be done via a proper JWT verification service
          const userId = 'user-id-from-token';
          
          // Add userId to request object
          (request as any).userId = userId;
        } catch (error) {
          return reply.status(401).send({ error: 'Invalid token' });
        }
      }
    }, async (request: FastifyRequest<{ Body: { name: string; handle: string; type: PersonaType; isDefault?: boolean } }>, reply: FastifyReply) => {
      try {
        const { name, handle, type, isDefault } = request.body;
        const userId = (request as any).userId;

        const persona = await this.profileService.createPersonaForUser(userId, name, handle, type, isDefault);
        return reply.status(201).send(persona);
      } catch (error: any) {
        request.log.error(error);
        return reply.status(500).send({ error: error.message || 'Internal Server Error' });
      }
    });

    // Get all personas for a user
    fastify.get('/personas', { 
      preHandler: async (request: FastifyRequest, reply: FastifyReply) => {
        try {
          const authHeader = request.headers.authorization;
          
          if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return reply.status(401).send({ error: 'Missing or invalid authorization header' });
          }
          
          // Extract user ID from JWT token
          const token = authHeader.substring(7);
          // For now, we'll use a placeholder - in a real implementation, this would be done via a proper JWT verification service
          const userId = 'user-id-from-token';
          
          // Add userId to request object
          (request as any).userId = userId;
        } catch (error) {
          return reply.status(401).send({ error: 'Invalid token' });
        }
      }
    }, async (request: FastifyRequest, reply: FastifyReply) => {
      try {
        const userId = (request as any).userId;

        const personas = await this.profileService.getPersonasForUser(userId);
        return reply.send(personas);
      } catch (error: any) {
        request.log.error(error);
        return reply.status(500).send({ error: error.message || 'Internal Server Error' });
      }
    });

    // Get a specific persona by ID
    fastify.get('/personas/:id', { 
      preHandler: async (request: FastifyRequest, reply: FastifyReply) => {
        try {
          const authHeader = request.headers.authorization;
          
          if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return reply.status(401).send({ error: 'Missing or invalid authorization header' });
          }
          
          // Extract user ID from JWT token
          const token = authHeader.substring(7);
          // For now, we'll use a placeholder - in a real implementation, this would be done via a proper JWT verification service
          const userId = 'user-id-from-token';
          
          // Add userId to request object
          (request as any).userId = userId;
        } catch (error) {
          return reply.status(401).send({ error: 'Invalid token' });
        }
      }
    }, async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
      try {
        const personaId = request.params.id;
        const userId = (request as any).userId;

        const persona = await this.profileService.getPersonaById(personaId);
        
        // Verify that the persona belongs to the user
        if (!persona || persona.userId !== userId) {
          return reply.status(404).send({ error: 'Persona not found' });
        }

        return reply.send(persona);
      } catch (error: any) {
        request.log.error(error);
        return reply.status(500).send({ error: error.message || 'Internal Server Error' });
      }
    });

    // Switch to a different persona
    fastify.post('/personas/:id/switch', { 
      preHandler: async (request: FastifyRequest, reply: FastifyReply) => {
        try {
          const authHeader = request.headers.authorization;
          
          if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return reply.status(401).send({ error: 'Missing or invalid authorization header' });
          }
          
          // Extract user ID from JWT token
          const token = authHeader.substring(7);
          // For now, we'll use a placeholder - in a real implementation, this would be done via a proper JWT verification service
          const userId = 'user-id-from-token';
          
          // Add userId to request object
          (request as any).userId = userId;
        } catch (error) {
          return reply.status(401).send({ error: 'Invalid token' });
        }
      }
    }, async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
      try {
        const personaId = request.params.id;
        const userId = (request as any).userId;

        const persona = await this.profileService.switchPersonaForUser(userId, personaId);
        
        // Verify that the persona belongs to the user
        if (!persona || persona.userId !== userId) {
          return reply.status(404).send({ error: 'Persona not found' });
        }

        return reply.send(persona);
      } catch (error: any) {
        request.log.error(error);
        return reply.status(500).send({ error: error.message || 'Internal Server Error' });
      }
    });

    // Get the active persona for the user
    fastify.get('/personas/active', { 
      preHandler: async (request: FastifyRequest, reply: FastifyReply) => {
        try {
          const authHeader = request.headers.authorization;
          
          if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return reply.status(401).send({ error: 'Missing or invalid authorization header' });
          }
          
          // Extract user ID from JWT token
          const token = authHeader.substring(7);
          // For now, we'll use a placeholder - in a real implementation, this would be done via a proper JWT verification service
          const userId = 'user-id-from-token';
          
          // Add userId to request object
          (request as any).userId = userId;
        } catch (error) {
          return reply.status(401).send({ error: 'Invalid token' });
        }
      }
    }, async (request: FastifyRequest, reply: FastifyReply) => {
      try {
        const userId = (request as any).userId;

        const persona = await this.profileService.getActivePersonaForUser(userId);
        if (!persona) {
          return reply.status(404).send({ error: 'No active persona found' });
        }

        return reply.send(persona);
      } catch (error: any) {
        request.log.error(error);
        return reply.status(500).send({ error: error.message || 'Internal Server Error' });
      }
    });

    // Update persona privacy settings
    fastify.patch('/personas/:id/privacy', { 
      preHandler: async (request: FastifyRequest, reply: FastifyReply) => {
        try {
          const authHeader = request.headers.authorization;
          
          if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return reply.status(401).send({ error: 'Missing or invalid authorization header' });
          }
          
          // Extract user ID from JWT token
          const token = authHeader.substring(7);
          // For now, we'll use a placeholder - in a real implementation, this would be done via a proper JWT verification service
          const userId = 'user-id-from-token';
          
          // Add userId to request object
          (request as any).userId = userId;
        } catch (error) {
          return reply.status(401).send({ error: 'Invalid token' });
        }
      }
    }, async (request: FastifyRequest<{ Params: { id: string }, Body: any }>, reply: FastifyReply) => {
      try {
        const personaId = request.params.id;
        const privacySettings = request.body;
        const userId = (request as any).userId;

        const persona = await this.profileService.getPersonaById(personaId);
        
        // Verify that the persona belongs to the user
        if (!persona || persona.userId !== userId) {
          return reply.status(404).send({ error: 'Persona not found' });
        }

        const updatedPersona = await this.profileService.updatePersonaPrivacy(personaId, privacySettings);
        return reply.send(updatedPersona);
      } catch (error: any) {
        request.log.error(error);
        return reply.status(500).send({ error: error.message || 'Internal Server Error' });
      }
    });

    // Set invisible mode for a persona
    fastify.put('/personas/:id/invisible-mode', { 
      preHandler: async (request: FastifyRequest, reply: FastifyReply) => {
        try {
          const authHeader = request.headers.authorization;
          
          if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return reply.status(401).send({ error: 'Missing or invalid authorization header' });
          }
          
          // Extract user ID from JWT token
          const token = authHeader.substring(7);
          // For now, we'll use a placeholder - in a real implementation, this would be done via a proper JWT verification service
          const userId = 'user-id-from-token';
          
          // Add userId to request object
          (request as any).userId = userId;
        } catch (error) {
          return reply.status(401).send({ error: 'Invalid token' });
        }
      }
    }, async (request: FastifyRequest<{ Params: { id: string }, Body: { enabled: boolean } }>, reply: FastifyReply) => {
      try {
        const personaId = request.params.id;
        const { enabled } = request.body;
        const userId = (request as any).userId;

        const persona = await this.profileService.getPersonaById(personaId);
        
        // Verify that the persona belongs to the user
        if (!persona || persona.userId !== userId) {
          return reply.status(404).send({ error: 'Persona not found' });
        }

        const result = await this.profileService.setPersonaInvisibleMode(personaId, enabled);
        return reply.send({ enabled: result });
      } catch (error: any) {
        request.log.error(error);
        return reply.status(500).send({ error: error.message || 'Internal Server Error' });
      }
    });

    // Get invisible mode status for a persona
    fastify.get('/personas/:id/invisible-mode', { 
      preHandler: async (request: FastifyRequest, reply: FastifyReply) => {
        try {
          const authHeader = request.headers.authorization;
          
          if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return reply.status(401).send({ error: 'Missing or invalid authorization header' });
          }
          
          // Extract user ID from JWT token
          const token = authHeader.substring(7);
          // For now, we'll use a placeholder - in a real implementation, this would be done via a proper JWT verification service
          const userId = 'user-id-from-token';
          
          // Add userId to request object
          (request as any).userId = userId;
        } catch (error) {
          return reply.status(401).send({ error: 'Invalid token' });
        }
      }
    }, async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
      try {
        const personaId = request.params.id;
        const userId = (request as any).userId;

        const persona = await this.profileService.getPersonaById(personaId);
        
        // Verify that the persona belongs to the user
        if (!persona || persona.userId !== userId) {
          return reply.status(404).send({ error: 'Persona not found' });
        }

        const isInvisible = await this.profileService.getPersonaInvisibleMode(personaId);
        return reply.send({ enabled: isInvisible });
      } catch (error: any) {
        request.log.error(error);
        return reply.status(500).send({ error: error.message || 'Internal Server Error' });
      }
    });

    // Get privacy dashboard for a persona
    fastify.get('/personas/:id/privacy-dashboard', { 
      preHandler: async (request: FastifyRequest, reply: FastifyReply) => {
        try {
          const authHeader = request.headers.authorization;
          
          if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return reply.status(401).send({ error: 'Missing or invalid authorization header' });
          }
          
          // Extract user ID from JWT token
          const token = authHeader.substring(7);
          // For now, we'll use a placeholder - in a real implementation, this would be done via a proper JWT verification service
          const userId = 'user-id-from-token';
          
          // Add userId to request object
          (request as any).userId = userId;
        } catch (error) {
          return reply.status(401).send({ error: 'Invalid token' });
        }
      }
    }, async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
      try {
        const personaId = request.params.id;
        const userId = (request as any).userId;

        const dashboard = await this.profileService.getPrivacyDashboardForUser(userId, personaId);
        if (!dashboard) {
          return reply.status(404).send({ error: 'Privacy dashboard not found' });
        }

        return reply.send(dashboard);
      } catch (error: any) {
        request.log.error(error);
        return reply.status(500).send({ error: error.message || 'Internal Server Error' });
      }
    });

    // Update privacy dashboard for a persona
    fastify.put('/personas/:id/privacy-dashboard', { 
      preHandler: async (request: FastifyRequest, reply: FastifyReply) => {
        try {
          const authHeader = request.headers.authorization;
          
          if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return reply.status(401).send({ error: 'Missing or invalid authorization header' });
          }
          
          // Extract user ID from JWT token
          const token = authHeader.substring(7);
          // For now, we'll use a placeholder - in a real implementation, this would be done via a proper JWT verification service
          const userId = 'user-id-from-token';
          
          // Add userId to request object
          (request as any).userId = userId;
        } catch (error) {
          return reply.status(401).send({ error: 'Invalid token' });
        }
      }
    }, async (request: FastifyRequest<{ Params: { id: string }, Body: { permissions: Record<string, boolean> } }>, reply: FastifyReply) => {
      try {
        const personaId = request.params.id;
        const { permissions } = request.body;
        const userId = (request as any).userId;

        const dashboard = await this.profileService.updatePrivacyDashboardForUser(userId, personaId, permissions);
        return reply.send(dashboard);
      } catch (error: any) {
        request.log.error(error);
        return reply.status(500).send({ error: error.message || 'Internal Server Error' });
      }
    });

    // Get profile by ID with privacy controls
    fastify.get('/profiles/:id/privacy', async (request: FastifyRequest<{ Params: { id: string }, Querystring: { viewerId?: string } }>, reply: FastifyReply) => {
      try {
        const profile = await this.profileService.getProfileByIdWithPrivacy(request.params.id, request.query.viewerId);
        if (!profile) {
          return reply.status(404).send({ error: 'Profile not found or access denied' });
        }
        return reply.send(profile);
      } catch (error) {
        request.log.error(error);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });

    // Update profile
    fastify.patch('/profiles/:id', async (request: FastifyRequest<{ Params: { id: string }, Body: ProfileUpdateRequest, Headers: { authorization?: string } }>, reply: FastifyReply) => {
      try {
        // Check if step-up auth is provided
        const authHeader = request.headers.authorization;
        const authToken = authHeader?.startsWith('Bearer ') ? authHeader.substring(7) : null;
        
        // Convert request body to Partial<Profile>
        const updates: Partial<Profile> = {};
        if (request.body.displayName !== undefined) {
          updates.displayName = request.body.displayName;
        }
        if (request.body.bio !== undefined) {
          updates.bio = request.body.bio;
        }
        if (request.body.avatarRef !== undefined) {
          updates.avatarRef = request.body.avatarRef;
        }
        if (request.body.privacyFlags !== undefined) {
          const privacyFlags: any = {};
          if (request.body.privacyFlags.searchVisibility !== undefined) {
            privacyFlags.searchVisibility = request.body.privacyFlags.searchVisibility;
          }
          if (request.body.privacyFlags.profileVisibility !== undefined) {
            privacyFlags.profileVisibility = request.body.privacyFlags.profileVisibility as ProfileVisibility;
          }
          if (request.body.privacyFlags.contactVisibility !== undefined) {
            privacyFlags.contactVisibility = request.body.privacyFlags.contactVisibility as ProfileVisibility;
          }
          
          // Only add privacyFlags to updates if it has properties
          if (Object.keys(privacyFlags).length > 0) {
            updates.privacyFlags = privacyFlags;
          }
        }
        
        let profile;
        if (authToken) {
          profile = await this.profileService.updateProfileWithAuth(request.params.id, updates, authToken);
        } else {
          profile = await this.profileService.updateProfile(request.params.id, updates);
        }
        return reply.send(profile);
      } catch (error: any) {
        request.log.error(error);
        if (error.message === 'Step-up authentication required for sensitive changes') {
          return reply.status(401).send({ error: error.message });
        }
        if (error.message === 'Profile edit rate limit exceeded') {
          return reply.status(429).send({ error: error.message });
        }
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });

    // Resolve profile by handle
    fastify.get('/profiles/resolve', async (request: FastifyRequest<{ Querystring: { handle: string } }>, reply: FastifyReply) => {
      try {
        const { profile, searchVisibilityDisabled } = await this.profileService.getProfileByHandleWithVisibilityCheck(request.query.handle);
        
        if (searchVisibilityDisabled) {
          return reply.status(403).send({ error: 'Profile search visibility is disabled' });
        }
        
        if (!profile) {
          return reply.status(404).send({ error: 'Profile not found' });
        }
        
        return reply.send(profile);
      } catch (error) {
        request.log.error(error);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });

    // Search profiles
    fastify.get('/profiles/search', async (request: FastifyRequest<{ Querystring: { q: string, limit?: string } }>, reply: FastifyReply) => {
      try {
        const query = request.query.q;
        const limit = request.query.limit ? parseInt(request.query.limit) : 50;
        
        if (!query || query.trim().length === 0) {
          return reply.status(400).send({ error: 'Search query is required' });
        }
        
        const profiles = await this.profileService.searchProfiles(query, limit);
        return reply.send(profiles);
      } catch (error) {
        request.log.error(error);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });

    // Submit KYC request
    fastify.post('/profiles/:id/kyc', async (request: FastifyRequest<{ Params: { id: string }, Body: KYCSubmitRequest }>, reply: FastifyReply) => {
      try {
        const kycRequest = await this.profileService.submitKYC(request.params.id, request.body.providerId, request.body.kycLevel);
        return reply.status(201).send(kycRequest);
      } catch (error) {
        request.log.error(error);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });

    // Add payout account
    fastify.post('/profiles/:id/payouts', async (request: FastifyRequest<{ Params: { id: string }, Body: PayoutAccountRequest }>, reply: FastifyReply) => {
      try {
        const payoutAccount = await this.profileService.addPayoutAccount(
          request.params.id,
          request.body.encryptedAccountDataRef,
          request.body.accountType
        );
        return reply.status(201).send(payoutAccount);
      } catch (error) {
        request.log.error(error);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });

    // Get payout accounts
    fastify.get('/profiles/:id/payouts', async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
      try {
        const payoutAccounts = await this.profileService.getPayoutAccountsByUserId(request.params.id);
        return reply.send(payoutAccounts);
      } catch (error) {
        request.log.error(error);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });

    // Get profile audit log
    fastify.get('/profiles/:id/audit', { 
      preHandler: async (request: FastifyRequest, reply: FastifyReply) => {
        try {
          const authHeader = request.headers.authorization;
          
          if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return reply.status(401).send({ error: 'Missing or invalid authorization header' });
          }
          
          // Extract user ID from JWT token
          // In a real implementation, this would be done via a proper JWT verification service
          const token = authHeader.substring(7);
          // For now, we'll use a placeholder
          const userId = 'user-id-from-token';
          
          // Add userId to request object
          (request as any).userId = userId;
        } catch (error) {
          return reply.status(401).send({ error: 'Invalid token' });
        }
      }
    }, async (request: FastifyRequest, reply: FastifyReply) => {
      try {
        // Check RBAC
        const userId = (request as any).userId;
        // In a real implementation, we would check if the user has permission to read audit logs
        // For now, we'll allow access as this is just a demonstration
        const auditLog = await this.profileService.getProfileAuditLog((request.params as any).id);
        return reply.send(auditLog);
      } catch (error: any) {
        request.log.error(error);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });
    
    // Export user data (GDPR)
    fastify.get('/profiles/:id/export', { 
      preHandler: async (request: FastifyRequest, reply: FastifyReply) => {
        try {
          const authHeader = request.headers.authorization;
          
          if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return reply.status(401).send({ error: 'Missing or invalid authorization header' });
          }
          
          // Extract user ID from JWT token
          // In a real implementation, this would be done via a proper JWT verification service
          const token = authHeader.substring(7);
          // For now, we'll use a placeholder
          const userId = 'user-id-from-token';
          
          // Add userId to request object
          (request as any).userId = userId;
        } catch (error) {
          return reply.status(401).send({ error: 'Invalid token' });
        }
      }
    }, async (request: FastifyRequest, reply: FastifyReply) => {
      try {
        // Check RBAC
        const userId = (request as any).userId;
        // In a real implementation, we would check if the user has permission to export data
        // For now, we'll allow access as this is just a demonstration
        const exportData = await this.profileService.exportUserData((request.params as any).id);
        return reply.send(exportData);
      } catch (error: any) {
        request.log.error(error);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });
    
    // Delete user data (GDPR)
    fastify.delete('/profiles/:id', { 
      preHandler: async (request: FastifyRequest, reply: FastifyReply) => {
        try {
          const authHeader = request.headers.authorization;
          
          if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return reply.status(401).send({ error: 'Missing or invalid authorization header' });
          }
          
          // Extract user ID from JWT token
          // In a real implementation, this would be done via a proper JWT verification service
          const token = authHeader.substring(7);
          // For now, we'll use a placeholder
          const userId = 'user-id-from-token';
          
          // Add userId to request object
          (request as any).userId = userId;
        } catch (error) {
          return reply.status(401).send({ error: 'Invalid token' });
        }
      }
    }, async (request: FastifyRequest, reply: FastifyReply) => {
      try {
        // Check RBAC
        const userId = (request as any).userId;
        // In a real implementation, we would check if the user has permission to delete data
        // For now, we'll allow access as this is just a demonstration
        await this.profileService.deleteUserData((request.params as any).id);
        return reply.status(204).send();
      } catch (error: any) {
        request.log.error(error);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });

    // Update user preferences
    fastify.patch('/profiles/:id/preferences', async (request: FastifyRequest<{ Params: { id: string }, Body: PreferencesUpdateRequest }>, reply: FastifyReply) => {
      try {
        const profile = await this.profileService.updatePreferences(request.params.id, request.body);
        return reply.send(profile);
      } catch (error: any) {
        request.log.error(error);
        if (error.message === 'Profile not found') {
          return reply.status(404).send({ error: error.message });
        }
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });

    // Follow user
    fastify.post('/profiles/:id/follow', async (request: FastifyRequest<{ Params: { id: string }, Headers: { authorization?: string } }>, reply: FastifyReply) => {
      try {
        const authHeader = request.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
          return reply.status(401).send({ error: 'Missing or invalid authorization header' });
        }

        // Extract follower ID from JWT token
        // In a real implementation, this would be done via a proper JWT verification service
        const token = authHeader.substring(7);
        const followerId = 'user-id-from-token'; // Placeholder
        
        const followingId = request.params.id;
        
        const following = await this.profileService.followUser(followerId, followingId);
        return reply.status(201).send(following);
      } catch (error: any) {
        request.log.error(error);
        if (error.message === 'Cannot follow yourself') {
          return reply.status(400).send({ error: error.message });
        }
        if (error.message === 'You are blocked by this user') {
          return reply.status(403).send({ error: error.message });
        }
        if (error.message === 'Follow rate limit exceeded') {
          return reply.status(429).send({ error: error.message });
        }
        if (error.message === 'Already following this user') {
          return reply.status(409).send({ error: error.message });
        }
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });

    // Unfollow user
    fastify.delete('/profiles/:id/follow', async (request: FastifyRequest<{ Params: { id: string }, Headers: { authorization?: string } }>, reply: FastifyReply) => {
      try {
        const authHeader = request.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
          return reply.status(401).send({ error: 'Missing or invalid authorization header' });
        }

        // Extract follower ID from JWT token
        // In a real implementation, this would be done via a proper JWT verification service
        const token = authHeader.substring(7);
        const followerId = 'user-id-from-token'; // Placeholder
        
        const followingId = request.params.id;
        
        await this.profileService.unfollowUser(followerId, followingId);
        return reply.status(204).send();
      } catch (error: any) {
        request.log.error(error);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });

    // Get followers
    fastify.get('/profiles/:id/followers', async (request: FastifyRequest<{ Params: { id: string }, Querystring: { limit?: string } }>, reply: FastifyReply) => {
      try {
        const limit = request.query.limit ? parseInt(request.query.limit) : 50;
        const followers = await this.profileService.getFollowers(request.params.id, limit);
        return reply.send(followers);
      } catch (error) {
        request.log.error(error);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });

    // Get following
    fastify.get('/profiles/:id/following', async (request: FastifyRequest<{ Params: { id: string }, Querystring: { limit?: string } }>, reply: FastifyReply) => {
      try {
        const limit = request.query.limit ? parseInt(request.query.limit) : 50;
        const following = await this.profileService.getFollowing(request.params.id, limit);
        return reply.send(following);
      } catch (error) {
        request.log.error(error);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });

    // Check if following user
    fastify.get('/profiles/:id/is-following', async (request: FastifyRequest<{ Params: { id: string }, Querystring: { targetId: string } }>, reply: FastifyReply) => {
      try {
        if (!request.query.targetId) {
          return reply.status(400).send({ error: 'targetId query parameter is required' });
        }
        
        const isFollowing = await this.profileService.isFollowing(request.params.id, request.query.targetId);
        return reply.send({ isFollowing });
      } catch (error) {
        request.log.error(error);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });

    // Block user
    fastify.post('/profiles/:id/block', async (request: FastifyRequest<{ Params: { id: string }, Headers: { authorization?: string } }>, reply: FastifyReply) => {
      try {
        const authHeader = request.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
          return reply.status(401).send({ error: 'Missing or invalid authorization header' });
        }

        // Extract blocker ID from JWT token
        // In a real implementation, this would be done via a proper JWT verification service
        const token = authHeader.substring(7);
        const blockerId = 'user-id-from-token'; // Placeholder
        
        const blockedId = request.params.id;
        
        const blocking = await this.profileService.blockUser(blockerId, blockedId);
        return reply.status(201).send(blocking);
      } catch (error: any) {
        request.log.error(error);
        if (error.message === 'Cannot block yourself') {
          return reply.status(400).send({ error: error.message });
        }
        if (error.message === 'Already blocking this user') {
          return reply.status(409).send({ error: error.message });
        }
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });

    // Unblock user
    fastify.delete('/profiles/:id/block', async (request: FastifyRequest<{ Params: { id: string }, Headers: { authorization?: string } }>, reply: FastifyReply) => {
      try {
        const authHeader = request.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
          return reply.status(401).send({ error: 'Missing or invalid authorization header' });
        }

        // Extract blocker ID from JWT token
        // In a real implementation, this would be done via a proper JWT verification service
        const token = authHeader.substring(7);
        const blockerId = 'user-id-from-token'; // Placeholder
        
        const blockedId = request.params.id;
        
        await this.profileService.unblockUser(blockerId, blockedId);
        return reply.status(204).send();
      } catch (error: any) {
        request.log.error(error);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });

    // Get blocked users
    fastify.get('/profiles/:id/blocked', async (request: FastifyRequest<{ Params: { id: string }, Headers: { authorization?: string } }>, reply: FastifyReply) => {
      try {
        const authHeader = request.headers.authorization;
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
          return reply.status(401).send({ error: 'Missing or invalid authorization header' });
        }

        // Extract blocker ID from JWT token
        // In a real implementation, this would be done via a proper JWT verification service
        const token = authHeader.substring(7);
        const blockerId = 'user-id-from-token'; // Placeholder
        
        const blockedUsers = await this.profileService.getBlockedUsers(blockerId);
        return reply.send(blockedUsers);
      } catch (error) {
        request.log.error(error);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });

    // Check if blocked by user
    fastify.get('/profiles/:id/is-blocked', async (request: FastifyRequest<{ Params: { id: string }, Querystring: { targetId: string } }>, reply: FastifyReply) => {
      try {
        if (!request.query.targetId) {
          return reply.status(400).send({ error: 'targetId query parameter is required' });
        }
        
        const isBlocked = await this.profileService.isBlocked(request.params.id, request.query.targetId);
        return reply.send({ isBlocked });
      } catch (error) {
        request.log.error(error);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });

    // Get user verification details
    fastify.get('/profiles/:id/verification', async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
      try {
        const verificationDetails = await this.profileService.getUserVerificationDetails(request.params.id);
        return reply.send(verificationDetails);
      } catch (error) {
        request.log.error(error);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });

    // Calculate profile completeness
    fastify.post('/profiles/:id/completeness', async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
      try {
        const completeness = await this.profileService.calculateProfileCompleteness(request.params.id);
        return reply.send(completeness);
      } catch (error: any) {
        request.log.error(error);
        if (error.message === 'Profile not found') {
          return reply.status(404).send({ error: error.message });
        }
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });

    // Get profile completeness
    fastify.get('/profiles/:id/completeness', async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
      try {
        const completeness = await this.profileService.getProfileCompleteness(request.params.id);
        if (!completeness) {
          return reply.status(404).send({ error: 'Profile completeness not found' });
        }
        return reply.send(completeness);
      } catch (error) {
        request.log.error(error);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });
  }
}