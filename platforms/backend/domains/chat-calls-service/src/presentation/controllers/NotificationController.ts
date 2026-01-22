import { FastifyInstance, FastifyRequest, FastifyReply } from "fastify";
import { NotificationService } from "../../application/services/NotificationService";
import { authenticate } from "../middleware/rbac.middleware";

export class NotificationController {
  constructor(private readonly notificationService: NotificationService) {}

  async registerRoutes(fastify: FastifyInstance): Promise<void> {
    // Register device token
    fastify.post("/notifications/device-tokens", {
      preHandler: [authenticate],
      handler: this.registerDeviceToken.bind(this),
    });

    // Unregister device token
    fastify.delete("/notifications/device-tokens", {
      preHandler: [authenticate],
      handler: this.unregisterDeviceToken.bind(this),
    });
  }

  private async registerDeviceToken(
    request: FastifyRequest,
    reply: FastifyReply,
  ) {
    try {
      // @ts-ignore
      const user = (request as any).user as { userId: string };
      const { deviceToken, deviceType } = request.body as any;

      // Validate request
      if (!deviceToken || !deviceType) {
        return reply
          .code(400)
          .send({ error: "deviceToken and deviceType are required" });
      }

      await this.notificationService.registerDeviceToken(
        user.userId,
        deviceToken,
        deviceType,
      );

      reply.send({ message: "Device token registered successfully" });
    } catch (error: any) {
      reply.code(500).send({ error: error.message });
    }
  }

  private async unregisterDeviceToken(
    request: FastifyRequest,
    reply: FastifyReply,
  ) {
    try {
      // @ts-ignore
      const user = (request as any).user as { userId: string };
      const { deviceToken } = request.body as any;

      // Validate request
      if (!deviceToken) {
        return reply.code(400).send({ error: "deviceToken is required" });
      }

      await this.notificationService.unregisterDeviceToken(
        user.userId,
        deviceToken,
      );

      reply.send({ message: "Device token unregistered successfully" });
    } catch (error: any) {
      reply.code(500).send({ error: error.message });
    }
  }
}
