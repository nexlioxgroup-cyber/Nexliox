/**
 * OAuth Controller
 */

import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { UserSettingsService } from '../../application/services/UserSettingsService';

interface UserPayload {
  id: string;
  [key: string]: any;
}

interface LinkAccountRequest {
  provider: string;
  oauth_token: string;
  consent_ts: string;
}

interface UnlinkAccountRequest {
  provider: string;
}

export class OAuthController {
  constructor(private readonly userSettingsService: UserSettingsService) {}

  /**
   * Register routes with Fastify instance
   * @param server Fastify instance
   */
  registerRoutes(server: FastifyInstance): void {
    // Define the authentication pre-handler
    const authenticate = async (request: FastifyRequest, reply: FastifyReply) => {
      try {
        await request.jwtVerify();
      } catch (err) {
        reply.status(401).send({ error: 'Unauthorized', message: 'Invalid or missing token' });
      }
    };

    server.post('/settings/oauth/link', {
      preHandler: [authenticate],
      handler: this.linkAccount.bind(this)
    });

    server.post('/settings/oauth/unlink', {
      preHandler: [authenticate],
      handler: this.unlinkAccount.bind(this)
    });
  }

  /**
   * Link connected account
   */
  private async linkAccount(request: FastifyRequest, reply: FastifyReply) {
    try {
      const user = request.user as UserPayload;
      const userId = user.id;
      const body = request.body as LinkAccountRequest;
      
      // Create account object
      const account = {
        account_id: body.oauth_token, // In a real implementation, this would be extracted from the token
        token: body.oauth_token,
        expires_at: new Date(Date.now() + 3600000), // 1 hour from now
        connected_at: new Date(body.consent_ts)
      };
      
      const settings = await this.userSettingsService.linkAccount(userId, body.provider, account);
      
      return reply.send(settings);
    } catch (error) {
      request.log.error(error);
      return reply.status(500).send({ error: 'Internal server error' });
    }
  }

  /**
   * Unlink connected account
   */
  private async unlinkAccount(request: FastifyRequest, reply: FastifyReply) {
    try {
      const user = request.user as UserPayload;
      const userId = user.id;
      const body = request.body as UnlinkAccountRequest;
      
      const settings = await this.userSettingsService.unlinkAccount(userId, body.provider);
      
      return reply.send(settings);
    } catch (error) {
      request.log.error(error);
      return reply.status(500).send({ error: 'Internal server error' });
    }
  }
}