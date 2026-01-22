import { FastifyInstance, FastifyRequest, FastifyReply } from "fastify";
import { DeviceService } from "../../application/services/DeviceService";
import { authenticate } from "../middleware/rbac.middleware";

export class DeviceController {
  constructor(private readonly deviceService: DeviceService) {}

  async registerRoutes(fastify: FastifyInstance): Promise<void> {
    // Register device
    fastify.post("/devices", {
      preHandler: [authenticate],
      handler: this.registerDevice.bind(this),
    });

    // Get user devices
    fastify.get("/devices", {
      preHandler: [authenticate],
      handler: this.getUserDevices.bind(this),
    });

    // Revoke device
    fastify.delete("/devices/:deviceId", {
      preHandler: [authenticate],
      handler: this.revokeDevice.bind(this),
    });

    // Update device last seen
    fastify.put("/devices/:deviceId/last-seen", {
      preHandler: [authenticate],
      handler: this.updateDeviceLastSeen.bind(this),
    });
  }

  private async registerDevice(request: FastifyRequest, reply: FastifyReply) {
    try {
      // @ts-ignore
      const user = (request as any).user as { userId: string };
      const { deviceId, deviceType, deviceName, publicKey } =
        request.body as any;

      // Validate request
      if (!deviceId || !deviceType) {
        return reply
          .code(400)
          .send({ error: "deviceId and deviceType are required" });
      }

      const device = await this.deviceService.registerDevice(
        user.userId,
        deviceId,
        deviceType,
        deviceName,
        publicKey,
      );

      reply.code(201).send(device);
    } catch (error: any) {
      reply.code(500).send({ error: error.message });
    }
  }

  private async getUserDevices(request: FastifyRequest, reply: FastifyReply) {
    try {
      // @ts-ignore
      const user = (request as any).user as { userId: string };
      const devices = await this.deviceService.getDevicesForUser(user.userId);

      reply.send(devices);
    } catch (error: any) {
      reply.code(500).send({ error: error.message });
    }
  }

  private async revokeDevice(request: FastifyRequest, reply: FastifyReply) {
    try {
      // @ts-ignore
      const user = (request as any).user as { userId: string };
      const { deviceId } = request.params as any;

      // Validate request
      if (!deviceId) {
        return reply.code(400).send({ error: "deviceId is required" });
      }

      await this.deviceService.revokeDevice(user.userId, deviceId);

      reply.send({ message: "Device revoked successfully" });
    } catch (error: any) {
      reply.code(500).send({ error: error.message });
    }
  }

  private async updateDeviceLastSeen(
    request: FastifyRequest,
    reply: FastifyReply,
  ) {
    try {
      // @ts-ignore
      const user = (request as any).user as { userId: string };
      const { deviceId } = request.params as any;

      // Validate request
      if (!deviceId) {
        return reply.code(400).send({ error: "deviceId is required" });
      }

      const device = await this.deviceService.updateDeviceLastSeen(
        user.userId,
        deviceId,
      );

      reply.send(device);
    } catch (error: any) {
      reply.code(500).send({ error: error.message });
    }
  }
}
