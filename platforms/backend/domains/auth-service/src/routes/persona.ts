import { FastifyPluginAsync } from 'fastify';
import jwt from 'jsonwebtoken';
import { v4 as uuidv4 } from 'uuid';
import { AccountRepository } from '../repositories/AccountRepository';
import { PersonaRepository } from '../repositories/PersonaRepository';
import { config } from '../config';
import { logger } from '../utils/logger';

// Define a type for JWT payload
interface JwtPayload {
  accountId: string;
  personaId: string;
  type?: string;
}

const personaRoutes: FastifyPluginAsync = async (fastify) => {
  const accountRepo = new AccountRepository();
  const personaRepo = new PersonaRepository();

  // Authentication middleware
  const authenticate = async (req: any, res: any) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).send({
        error: {
          code: 'UNAUTHORIZED',
          message: 'Authorization header missing or invalid'
        }
      });
      return;
    }

    const token = authHeader.split(' ')[1];
    try {
      const decoded = jwt.verify(token, config.JWT_SECRET) as JwtPayload;
      (req as any).user = decoded;
    } catch (error) {
      res.status(401).send({
        error: {
          code: 'INVALID_TOKEN',
          message: 'Invalid or expired token'
        }
      });
      return;
    }
  };

  // Create a new persona
  fastify.post('/', async (req, res) => {
    await authenticate(req, res);
    if (res.sent) return; // If authentication failed, return early

    try {
      const decoded = (req as any).user as JwtPayload;
      const { name, handle, type, visibility, surfaces } = req.body as {
        name: string;
        handle: string;
        type: 'public' | 'close_circle' | 'anonymous' | 'custom';
        visibility: 'public' | 'restricted' | 'invite_only' | 'anonymous';
        surfaces: string[];
      };

      // Check if user has reached the maximum number of personas
      const personaCount = await personaRepo.countPersonasByAccountId(decoded.accountId);
      if (personaCount >= config.MAX_PERSONAS_PER_ACCOUNT) {
        return res.status(400).send({
          error: {
            code: 'MAX_PERSONAS_REACHED',
            message: `Maximum number of personas (${config.MAX_PERSONAS_PER_ACCOUNT}) reached`
          }
        });
      }

      // Check if handle is already taken
      // Note: In a real implementation, you'd want to check across all accounts
      // For this example, we'll assume handles are unique per account only

      const persona = await personaRepo.createPersona({
        accountId: decoded.accountId,
        name,
        handle,
        type,
        visibility,
        surfaces: surfaces || ['shell', 'quickcast'], // Default surfaces
        privacySettings: {},
        bio: undefined,
        avatar: undefined
      });

      logger.info('New persona created', { personaId: persona.id, accountId: decoded.accountId });

      return res.status(201).send({
        data: {
          id: persona.id,
          name: persona.name,
          handle: persona.handle,
          type: persona.type,
          visibility: persona.visibility,
          surfaces: persona.surfaces,
          createdAt: persona.createdAt
        }
      });
    } catch (error) {
      logger.error('Create persona error', { error });
      return res.status(500).send({
        error: {
          code: 'CREATE_PERSONA_ERROR',
          message: 'An error occurred while creating persona'
        }
      });
    }
  });

  // Get all personas for current account
  fastify.get('/', async (req, res) => {
    await authenticate(req, res);
    if (res.sent) return; // If authentication failed, return early

    try {
      const decoded = (req as any).user as JwtPayload;

      const personas = await personaRepo.findPersonasByAccountId(decoded.accountId);

      return res.status(200).send({
        data: personas.map(p => ({
          id: p.id,
          name: p.name,
          handle: p.handle,
          type: p.type,
          visibility: p.visibility,
          surfaces: p.surfaces,
          createdAt: p.createdAt,
          updatedAt: p.updatedAt
        }))
      });
    } catch (error) {
      logger.error('Get personas error', { error });
      return res.status(500).send({
        error: {
          code: 'GET_PERSONAS_ERROR',
          message: 'An error occurred while fetching personas'
        }
      });
    }
  });

  // Get a specific persona
  fastify.get('/:personaId', async (req, res) => {
    await authenticate(req, res);
    if (res.sent) return; // If authentication failed, return early

    try {
      const decoded = (req as any).user as JwtPayload;
      const { personaId } = req.params as { personaId: string };

      const persona = await personaRepo.findPersonaById(personaId);

      if (!persona) {
        return res.status(404).send({
          error: {
            code: 'PERSONA_NOT_FOUND',
            message: 'Persona not found'
          }
        });
      }

      // Ensure the persona belongs to the authenticated account
      if (persona.accountId !== decoded.accountId) {
        return res.status(403).send({
          error: {
            code: 'FORBIDDEN',
            message: 'You do not have permission to access this persona'
          }
        });
      }

      return res.status(200).send({
        data: {
          id: persona.id,
          name: persona.name,
          handle: persona.handle,
          type: persona.type,
          visibility: persona.visibility,
          surfaces: persona.surfaces,
          privacySettings: persona.privacySettings,
          bio: persona.bio,
          avatar: persona.avatar,
          createdAt: persona.createdAt,
          updatedAt: persona.updatedAt
        }
      });
    } catch (error) {
      logger.error('Get persona error', { error });
      return res.status(500).send({
        error: {
          code: 'GET_PERSONA_ERROR',
          message: 'An error occurred while fetching persona'
        }
      });
    }
  });

  // Update a persona
  fastify.put('/:personaId', async (req, res) => {
    await authenticate(req, res);
    if (res.sent) return; // If authentication failed, return early

    try {
      const decoded = (req as any).user as JwtPayload;
      const { personaId } = req.params as { personaId: string };
      const updateData = req.body as {
        name?: string;
        handle?: string;
        type?: 'public' | 'close_circle' | 'anonymous' | 'custom';
        visibility?: 'public' | 'restricted' | 'invite_only' | 'anonymous';
        surfaces?: string[];
        privacySettings?: any;
        bio?: string;
        avatar?: string;
      };

      const persona = await personaRepo.findPersonaById(personaId);

      if (!persona) {
        return res.status(404).send({
          error: {
            code: 'PERSONA_NOT_FOUND',
            message: 'Persona not found'
          }
        });
      }

      // Ensure the persona belongs to the authenticated account
      if (persona.accountId !== decoded.accountId) {
        return res.status(403).send({
          error: {
            code: 'FORBIDDEN',
            message: 'You do not have permission to update this persona'
          }
        });
      }

      // Update the persona
      const updatedPersona = await personaRepo.updatePersona(personaId, updateData);

      if (!updatedPersona) {
        return res.status(500).send({
          error: {
            code: 'UPDATE_PERSONA_ERROR',
            message: 'Failed to update persona'
          }
        });
      }

      logger.info('Persona updated', { personaId: updatedPersona.id });

      return res.status(200).send({
        data: {
          id: updatedPersona.id,
          name: updatedPersona.name,
          handle: updatedPersona.handle,
          type: updatedPersona.type,
          visibility: updatedPersona.visibility,
          surfaces: updatedPersona.surfaces,
          privacySettings: updatedPersona.privacySettings,
          bio: updatedPersona.bio,
          avatar: updatedPersona.avatar,
          createdAt: updatedPersona.createdAt,
          updatedAt: updatedPersona.updatedAt
        }
      });
    } catch (error) {
      logger.error('Update persona error', { error });
      return res.status(500).send({
        error: {
          code: 'UPDATE_PERSONA_ERROR',
          message: 'An error occurred while updating persona'
        }
      });
    }
  });

  // Switch to a different persona
  fastify.put('/:personaId/switch', async (req, res) => {
    await authenticate(req, res);
    if (res.sent) return; // If authentication failed, return early

    try {
      const decoded = (req as any).user as JwtPayload;
      const { personaId } = req.params as { personaId: string };

      const persona = await personaRepo.findPersonaById(personaId);

      if (!persona) {
        return res.status(404).send({
          error: {
            code: 'PERSONA_NOT_FOUND',
            message: 'Persona not found'
          }
        });
      }

      // Ensure the persona belongs to the authenticated account
      if (persona.accountId !== decoded.accountId) {
        return res.status(403).send({
          error: {
            code: 'FORBIDDEN',
            message: 'You do not have permission to switch to this persona'
          }
        });
      }

      // Generate new JWT token with the new persona
      const newToken = jwt.sign({
        accountId: decoded.accountId,
        personaId: persona.id
      } as JwtPayload, config.JWT_SECRET, { expiresIn: config.JWT_EXPIRES_IN });

      logger.info('Persona switched', { personaId: persona.id, accountId: decoded.accountId });

      return res.status(200).send({
        data: {
          newPersonaId: persona.id,
          token: newToken
        }
      });
    } catch (error) {
      logger.error('Switch persona error', { error });
      return res.status(500).send({
        error: {
          code: 'SWITCH_PERSONA_ERROR',
          message: 'An error occurred while switching persona'
        }
      });
    }
  });

  // Delete a persona
  fastify.delete('/:personaId', async (req, res) => {
    await authenticate(req, res);
    if (res.sent) return; // If authentication failed, return early

    try {
      const decoded = (req as any).user as JwtPayload;
      const { personaId } = req.params as { personaId: string };

      const persona = await personaRepo.findPersonaById(personaId);

      if (!persona) {
        return res.status(404).send({
          error: {
            code: 'PERSONA_NOT_FOUND',
            message: 'Persona not found'
          }
        });
      }

      // Ensure the persona belongs to the authenticated account
      if (persona.accountId !== decoded.accountId) {
        return res.status(403).send({
          error: {
            code: 'FORBIDDEN',
            message: 'You do not have permission to delete this persona'
          }
        });
      }

      // Don't allow deletion of the last persona
      const personaCount = await personaRepo.countPersonasByAccountId(decoded.accountId);
      if (personaCount <= 1) {
        return res.status(400).send({
          error: {
            code: 'CANNOT_DELETE_LAST_PERSONA',
            message: 'Cannot delete the last persona. Each account must have at least one persona.'
          }
        });
      }

      const deleted = await personaRepo.deletePersona(personaId);

      if (!deleted) {
        return res.status(500).send({
          error: {
            code: 'DELETE_PERSONA_ERROR',
            message: 'Failed to delete persona'
          }
        });
      }

      logger.info('Persona deleted', { personaId: persona.id });

      return res.status(200).send({
        data: {
          message: 'Persona deleted successfully'
        }
      });
    } catch (error) {
      logger.error('Delete persona error', { error });
      return res.status(500).send({
        error: {
          code: 'DELETE_PERSONA_ERROR',
          message: 'An error occurred while deleting persona'
        }
      });
    }
  });
};

export { personaRoutes };