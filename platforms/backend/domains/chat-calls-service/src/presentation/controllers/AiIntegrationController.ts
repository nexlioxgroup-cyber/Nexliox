import { FastifyInstance, FastifyRequest, FastifyReply } from "fastify";
import { AiIntegrationService } from "../../application/services/AiIntegrationService";
import { authenticate } from "../middleware/rbac.middleware";

export class AiIntegrationController {
  constructor(private readonly aiIntegrationService: AiIntegrationService) {}

  async registerRoutes(fastify: FastifyInstance): Promise<void> {
    // Generate smart replies for a message
    fastify.post("/ai/smart-replies", {
      preHandler: [authenticate],
      handler: this.generateSmartReplies.bind(this),
    });

    // Convert voice message to text
    fastify.post("/ai/voice-to-text", {
      preHandler: [authenticate],
      handler: this.voiceToText.bind(this),
    });

    // Detect spam in a message
    fastify.post("/ai/spam-detection", {
      preHandler: [authenticate],
      handler: this.detectSpam.bind(this),
    });
  }

  private async generateSmartReplies(
    request: FastifyRequest,
    reply: FastifyReply,
  ) {
    try {
      const { message } = request.body as any;

      // Validate request
      if (!message) {
        return reply.code(400).send({ error: "message is required" });
      }

      const replies =
        await this.aiIntegrationService.generateSmartReplies(message);
      reply.code(201).send({ replies });
    } catch (error: any) {
      reply.code(500).send({ error: error.message });
    }
  }

  private async voiceToText(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { voiceMessageRef } = request.body as any;

      // Validate request
      if (!voiceMessageRef) {
        return reply.code(400).send({ error: "voiceMessageRef is required" });
      }

      const transcription =
        await this.aiIntegrationService.voiceToText(voiceMessageRef);
      reply.code(201).send({ transcription });
    } catch (error: any) {
      reply.code(500).send({ error: error.message });
    }
  }

  private async detectSpam(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { message } = request.body as any;

      // Validate request
      if (!message) {
        return reply.code(400).send({ error: "message is required" });
      }

      const isSpam = await this.aiIntegrationService.detectSpam(message);
      reply.send({ isSpam });
    } catch (error: any) {
      reply.code(500).send({ error: error.message });
    }
  }
}
