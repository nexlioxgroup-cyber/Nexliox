import { FastifyInstance, FastifyRequest, FastifyReply } from "fastify";
import { ChatController } from "./controllers/ChatController";
import { CallController } from "./controllers/CallController";
import { PresenceController } from "./controllers/PresenceController";
import { EphemeralMessageController } from "./controllers/EphemeralMessageController";
import { WebRTCController } from "./controllers/WebRTCController";
import { NotificationController } from "./controllers/NotificationController";
import { DeviceController } from "./controllers/DeviceController";
import { ReactionController } from "./controllers/ReactionController";
import { AiIntegrationController } from "./controllers/AiIntegrationController";

interface ServiceContainer {
  chatService: any;
  callService: any;
  presenceService: any;
  ephemeralMessageService: any;
  webRTCService: any;
  notificationService: any;
  deviceService: any;
  reactionService: any;
  aiIntegrationService: any;
}

export async function registerRoutes(
  fastify: FastifyInstance,
  services: ServiceContainer,
): Promise<void> {
  // Initialize controllers
  const chatController = new ChatController(services.chatService);
  const callController = new CallController(services.callService);
  const presenceController = new PresenceController(services.presenceService);
  const ephemeralMessageController = new EphemeralMessageController(
    services.ephemeralMessageService,
  );
  const webRTCController = new WebRTCController(services.webRTCService);
  const notificationController = new NotificationController(
    services.notificationService,
  );
  const deviceController = new DeviceController(services.deviceService);
  const reactionController = new ReactionController(services.reactionService);
  const aiIntegrationController = new AiIntegrationController(
    services.aiIntegrationService,
  );

  // Register routes
  await chatController.registerRoutes(fastify);
  await callController.registerRoutes(fastify);
  await presenceController.registerRoutes(fastify);
  await ephemeralMessageController.registerRoutes(fastify);
  await webRTCController.registerRoutes(fastify);
  await notificationController.registerRoutes(fastify);
  await deviceController.registerRoutes(fastify);
  await reactionController.registerRoutes(fastify);
  await aiIntegrationController.registerRoutes(fastify);

  // Rooms routes (rooms, local discovery, etc.)
  const { roomsRoutes } = require('./routes/rooms');
  await roomsRoutes(fastify);

  // Version endpoint
  fastify.get(
    "/version",
    async (request: FastifyRequest, reply: FastifyReply) => {
      reply.send({ version: "1.0.0" });
    },
  );
}
