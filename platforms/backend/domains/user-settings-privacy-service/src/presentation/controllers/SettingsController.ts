import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { UserSettingsService } from '../../application/services/UserSettingsService';
import { PrivacyDashboardService } from '../../application/services/PrivacyDashboardService';
import { JWTService } from '../../infrastructure/security/JWTService';

interface UpdateSettingsRequest {
  privacy?: any;
  notifications?: any;
  ad_prefs?: any;
  feature_flags?: Record<string, any>;
}

interface UserPayload {
  id: string;
  [key: string]: any;
}

export class SettingsController {
  private jwtService: JWTService;

  constructor(
    private readonly userSettingsService: UserSettingsService,
    private readonly privacyDashboardService: PrivacyDashboardService,
    jwtSecret: string
  ) {
    this.jwtService = new JWTService(jwtSecret);
  }

  /**
   * Register routes with Fastify instance
   * @param server Fastify instance
   */
  registerRoutes(server: FastifyInstance): void {
    // Define the authentication pre-handler
    const authenticate = async (request: FastifyRequest, reply: FastifyReply) => {
      try {
        const authHeader = request.headers.authorization;
        
        if (!authHeader || !authHeader.startsWith('Bearer ')) {
          return reply.status(401).send({ error: 'Unauthorized', message: 'Missing or invalid authorization header' });
        }
        
        const token = authHeader.substring(7);
        const payload = await this.jwtService.verify(token);
        
        if (!payload) {
          return reply.status(401).send({ error: 'Unauthorized', message: 'Invalid or expired token' });
        }
        
        // Attach user info to the request
        (request as any).user = {
          id: payload.sub
        };
      } catch (err) {
        reply.status(500).send({ error: 'Internal Server Error', message: 'Authentication failed' });
      }
    };

    server.get('/settings', {
      preHandler: [authenticate],
      handler: this.getUserSettings.bind(this)
    });

    server.put('/settings', {
      preHandler: [authenticate],
      handler: this.updateUserSettings.bind(this)
    });

    // Privacy Dashboard endpoint (FR-P2 and FR-RP5)
    server.get('/privacy-dashboard', {
      preHandler: [authenticate],
      handler: this.getPrivacyDashboard.bind(this)
    });
  }

  /**
   * Get user settings
   */
  private async getUserSettings(request: FastifyRequest, reply: FastifyReply) {
    try {
      const user = request.user as UserPayload;
      const userId = user.id;
      const settings = await this.userSettingsService.getUserSettings(userId);
      
      if (!settings) {
        return reply.status(404).send({ error: 'Settings not found' });
      }
      
      return reply.send(settings);
    } catch (error) {
      request.log.error(error);
      return reply.status(500).send({ error: 'Internal server error' });
    }
  }

  /**
   * Update user settings
   */
  private async updateUserSettings(request: FastifyRequest, reply: FastifyReply) {
    try {
      const user = request.user as UserPayload;
      const userId = user.id;
      const body = request.body as UpdateSettingsRequest;
      
      let settings = await this.userSettingsService.getUserSettings(userId);
      
      if (!settings) {
        settings = await this.userSettingsService.createUserSettings(userId);
      }
      
      if (body.privacy) {
        settings = await this.userSettingsService.updateUserPrivacy(userId, body.privacy);
      }
      
      if (body.notifications) {
        settings = await this.userSettingsService.updateUserNotifications(userId, body.notifications);
      }
      
      if (body.ad_prefs) {
        settings = await this.userSettingsService.updateUserAdPreferences(userId, body.ad_prefs);
      }
      
      if (body.feature_flags) {
        settings = await this.userSettingsService.updateUserFeatureFlags(userId, body.feature_flags);
      }
      
      return reply.send(settings);
    } catch (error) {
      request.log.error(error);
      return reply.status(500).send({ error: 'Internal server error' });
    }
  }

  /**
   * Get privacy dashboard data (FR-P2 and FR-RP5)
   */
  private async getPrivacyDashboard(request: FastifyRequest, reply: FastifyReply) {
    try {
      const user = request.user as UserPayload;
      const userId = user.id;
      
      const dashboardData = await this.privacyDashboardService.getPrivacyDashboardData(userId);
      
      return reply.send(dashboardData);
    } catch (error) {
      request.log.error(error);
      return reply.status(500).send({ error: 'Internal server error' });
    }
  }
}
