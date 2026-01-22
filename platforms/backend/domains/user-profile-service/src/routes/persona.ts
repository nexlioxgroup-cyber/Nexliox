import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { ProfileService } from '../application/services/ProfileService';
import { PersonaType } from '../domain/models/Profile';

interface PersonaCreateRequest {
  name: string;
  handle: string;
  type: PersonaType;
  isDefault?: boolean;
}

interface PersonaUpdateRequest {
  name?: string;
  handle?: string;
  type?: PersonaType;
  isDefault?: boolean;
  isActive?: boolean;
}

interface PersonaPrivacyUpdateRequest {
  searchVisibility?: boolean;
  profileVisibility?: 'public' | 'followers_only' | 'private';
  contactVisibility?: 'public' | 'followers_only' | 'private';
  contentVisibility?: 'public' | 'followers_only' | 'private';
  dataCollection?: {
    location?: boolean;
    deviceInfo?: boolean;
    browsingHistory?: boolean;
    interactionData?: boolean;
  };
  permissions?: Record<string, boolean>;
}

interface PrivacyDashboardUpdateRequest {
  permissions: Record<string, boolean>;
}

export const registerPersonaRoutes = (fastify: FastifyInstance, profileService: ProfileService) => {
  // Create a new persona for the user
  fastify.post('/personas', async (request: FastifyRequest<{ Body: PersonaCreateRequest }>, reply: FastifyReply) => {
    try {
      const { name, handle, type, isDefault } = request.body;
      const userId = (request as any).userId; // Assuming userId is added by authentication middleware

      if (!userId) {
        return reply.status(401).send({ error: 'Authentication required' });
      }

      const persona = await profileService.createPersonaForUser(userId, name, handle, type, isDefault);
      return reply.status(201).send(persona);
    } catch (error: any) {
      request.log.error(error);
      return reply.status(500).send({ error: error.message || 'Internal Server Error' });
    }
  });

  // Get all personas for a user
  fastify.get('/personas', async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const userId = (request as any).userId; // Assuming userId is added by authentication middleware

      if (!userId) {
        return reply.status(401).send({ error: 'Authentication required' });
      }

      const personas = await profileService.getPersonasForUser(userId);
      return reply.send(personas);
    } catch (error: any) {
      request.log.error(error);
      return reply.status(500).send({ error: error.message || 'Internal Server Error' });
    }
  });

  // Get a specific persona by ID
  fastify.get('/personas/:id', async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    try {
      const personaId = request.params.id;
      const userId = (request as any).userId; // Assuming userId is added by authentication middleware

      if (!userId) {
        return reply.status(401).send({ error: 'Authentication required' });
      }

      const persona = await profileService.getPersonaById(personaId);
      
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

  // Update a persona
  fastify.put('/personas/:id', async (request: FastifyRequest<{ Params: { id: string }, Body: PersonaUpdateRequest }>, reply: FastifyReply) => {
    try {
      const personaId = request.params.id;
      const updates = request.body;
      const userId = (request as any).userId; // Assuming userId is added by authentication middleware

      if (!userId) {
        return reply.status(401).send({ error: 'Authentication required' });
      }

      // Get the persona to verify it belongs to the user
      const existingPersona = await profileService.getPersonaById(personaId);
      if (!existingPersona || existingPersona.userId !== userId) {
        return reply.status(404).send({ error: 'Persona not found' });
      }

      // For now, we'll just return the existing persona with the updates applied
      // In a real implementation, we would update the persona in the database
      const updatedPersona = {
        ...existingPersona,
        ...updates,
        updatedAt: new Date()
      };

      return reply.send(updatedPersona);
    } catch (error: any) {
      request.log.error(error);
      return reply.status(500).send({ error: error.message || 'Internal Server Error' });
    }
  });

  // Delete a persona
  fastify.delete('/personas/:id', async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    try {
      const personaId = request.params.id;
      const userId = (request as any).userId; // Assuming userId is added by authentication middleware

      if (!userId) {
        return reply.status(401).send({ error: 'Authentication required' });
      }

      // Get the persona to verify it belongs to the user
      const persona = await profileService.getPersonaById(personaId);
      if (!persona || persona.userId !== userId) {
        return reply.status(404).send({ error: 'Persona not found' });
      }

      // In a real implementation, we would delete the persona from the database
      // For now, we'll just return a success response

      return reply.status(204).send();
    } catch (error: any) {
      request.log.error(error);
      return reply.status(500).send({ error: error.message || 'Internal Server Error' });
    }
  });

  // Switch to a different persona
  fastify.post('/personas/:id/switch', async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    try {
      const personaId = request.params.id;
      const userId = (request as any).userId; // Assuming userId is added by authentication middleware

      if (!userId) {
        return reply.status(401).send({ error: 'Authentication required' });
      }

      const persona = await profileService.switchPersonaForUser(userId, personaId);
      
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
  fastify.get('/personas/active', async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const userId = (request as any).userId; // Assuming userId is added by authentication middleware

      if (!userId) {
        return reply.status(401).send({ error: 'Authentication required' });
      }

      const persona = await profileService.getActivePersonaForUser(userId);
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
  fastify.patch('/personas/:id/privacy', async (request: FastifyRequest<{ Params: { id: string }, Body: PersonaPrivacyUpdateRequest }>, reply: FastifyReply) => {
    try {
      const personaId = request.params.id;
      const privacySettings = request.body;
      const userId = (request as any).userId; // Assuming userId is added by authentication middleware

      if (!userId) {
        return reply.status(401).send({ error: 'Authentication required' });
      }

      const persona = await profileService.getPersonaById(personaId);
      
      // Verify that the persona belongs to the user
      if (!persona || persona.userId !== userId) {
        return reply.status(404).send({ error: 'Persona not found' });
      }

      const updatedPersona = await profileService.updatePersonaPrivacy(personaId, privacySettings);
      return reply.send(updatedPersona);
    } catch (error: any) {
      request.log.error(error);
      return reply.status(500).send({ error: error.message || 'Internal Server Error' });
    }
  });

  // Set invisible mode for a persona
  fastify.put('/personas/:id/invisible-mode', async (request: FastifyRequest<{ Params: { id: string }, Body: { enabled: boolean } }>, reply: FastifyReply) => {
    try {
      const personaId = request.params.id;
      const { enabled } = request.body;
      const userId = (request as any).userId; // Assuming userId is added by authentication middleware

      if (!userId) {
        return reply.status(401).send({ error: 'Authentication required' });
      }

      const persona = await profileService.getPersonaById(personaId);
      
      // Verify that the persona belongs to the user
      if (!persona || persona.userId !== userId) {
        return reply.status(404).send({ error: 'Persona not found' });
      }

      const result = await profileService.setPersonaInvisibleMode(personaId, enabled);
      return reply.send({ enabled: result });
    } catch (error: any) {
      request.log.error(error);
      return reply.status(500).send({ error: error.message || 'Internal Server Error' });
    }
  });

  // Get invisible mode status for a persona
  fastify.get('/personas/:id/invisible-mode', async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    try {
      const personaId = request.params.id;
      const userId = (request as any).userId; // Assuming userId is added by authentication middleware

      if (!userId) {
        return reply.status(401).send({ error: 'Authentication required' });
      }

      const persona = await profileService.getPersonaById(personaId);
      
      // Verify that the persona belongs to the user
      if (!persona || persona.userId !== userId) {
        return reply.status(404).send({ error: 'Persona not found' });
      }

      const isInvisible = await profileService.getPersonaInvisibleMode(personaId);
      return reply.send({ enabled: isInvisible });
    } catch (error: any) {
      request.log.error(error);
      return reply.status(500).send({ error: error.message || 'Internal Server Error' });
    }
  });

  // Get privacy dashboard for a persona
  fastify.get('/personas/:id/privacy-dashboard', async (request: FastifyRequest<{ Params: { id: string } }>, reply: FastifyReply) => {
    try {
      const personaId = request.params.id;
      const userId = (request as any).userId; // Assuming userId is added by authentication middleware

      if (!userId) {
        return reply.status(401).send({ error: 'Authentication required' });
      }

      const dashboard = await profileService.getPrivacyDashboardForUser(userId, personaId);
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
  fastify.put('/personas/:id/privacy-dashboard', async (request: FastifyRequest<{ Params: { id: string }, Body: PrivacyDashboardUpdateRequest }>, reply: FastifyReply) => {
    try {
      const personaId = request.params.id;
      const { permissions } = request.body;
      const userId = (request as any).userId; // Assuming userId is added by authentication middleware

      if (!userId) {
        return reply.status(401).send({ error: 'Authentication required' });
      }

      const dashboard = await profileService.updatePrivacyDashboardForUser(userId, personaId, permissions);
      return reply.send(dashboard);
    } catch (error: any) {
      request.log.error(error);
      return reply.status(500).send({ error: error.message || 'Internal Server Error' });
    }
  });
};