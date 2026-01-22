import { FastifyInstance, FastifyRequest, FastifyReply } from "fastify";
import { PresenceService } from "../../application/services/PresenceService";
import { PresenceStatus } from "../../domain/models/Presence";
import {
  authenticate,
  authorize,
  UserRole,
} from "../middleware/rbac.middleware";

export class PresenceController {
  constructor(private readonly presenceService: PresenceService) {}

  async registerRoutes(fastify: FastifyInstance): Promise<void> {
    // Update user presence (users can only update their own presence)
    fastify.post("/presence", {
      preHandler: [authenticate],
      handler: this.updateUserPresence.bind(this),
    });

    // Get user presence
    fastify.get("/presence/:userId", {
      preHandler: [authenticate],
      handler: this.getUserPresence.bind(this),
    });

    // Get online users
    fastify.get("/presence/online", {
      preHandler: [authenticate],
      handler: this.getOnlineUsers.bind(this),
    });

    // Update last seen (admin only)
    fastify.put("/presence/:userId/last-seen", {
      preHandler: [
        authenticate,
        authorize([UserRole.ADMIN, UserRole.SUPER_ADMIN]),
      ],
      handler: this.updateLastSeen.bind(this),
    });
  }

  private async updateUserPresence(
    request: FastifyRequest,
    reply: FastifyReply,
  ) {
    try {
      const { userId, status, metadata } = request.body as any;
      const presenceStatus = status as PresenceStatus;
      const presence = await this.presenceService.updateUserPresence(
        userId,
        presenceStatus,
        metadata,
      );
      reply.code(201).send(presence);
    } catch (error: any) {
      reply.code(500).send({ error: error.message });
    }
  }

  private async getUserPresence(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { userId } = request.params as any;
      const presence = await this.presenceService.getUserPresence(userId);
      if (presence) {
        reply.send(presence);
      } else {
        reply.code(404).send({ error: "Presence not found" });
      }
    } catch (error: any) {
      reply.code(500).send({ error: error.message });
    }
  }

  private async getOnlineUsers(request: FastifyRequest, reply: FastifyReply) {
    try {
      const presences = await this.presenceService.getOnlineUsers();
      reply.send(presences);
    } catch (error: any) {
      reply.code(500).send({ error: error.message });
    }
  }

  private async updateLastSeen(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { userId } = request.params as any;
      const presence = await this.presenceService.updateLastSeen(userId);
      reply.send(presence);
    } catch (error: any) {
      reply.code(500).send({ error: error.message });
    }
  }
}
