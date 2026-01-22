import { FastifyInstance, FastifyRequest, FastifyReply } from "fastify";

export interface WebRTCService {
  createOffer(
    conversationId: string,
    sdp: string,
  ): Promise<{ offerId: string; sdp: string }>;
  createAnswer(offerId: string, sdp: string): Promise<{ answerId: string }>;
  exchangeCandidates(sessionId: string, candidate: string): Promise<void>;
}

export class WebRTCController {
  constructor(private readonly webRTCService: WebRTCService) {}

  async registerRoutes(fastify: FastifyInstance): Promise<void> {
    // Create WebRTC offer
    fastify.post("/webrtc/offer", this.createOffer.bind(this));

    // Create WebRTC answer
    fastify.post("/webrtc/answer", this.createAnswer.bind(this));

    // Exchange ICE candidates
    fastify.post("/webrtc/candidates", this.exchangeCandidates.bind(this));
  }

  private async createOffer(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { conversationId, sdp } = request.body as any;

      // Validate request
      if (!conversationId || !sdp) {
        return reply
          .code(400)
          .send({ error: "conversationId and sdp are required" });
      }

      const result = await this.webRTCService.createOffer(conversationId, sdp);
      reply.code(201).send(result);
    } catch (error: any) {
      if (error.message === "Conversation not found") {
        reply.code(404).send({ error: error.message });
      } else {
        reply.code(500).send({ error: error.message });
      }
    }
  }

  private async createAnswer(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { offerId, sdp } = request.body as any;

      // Validate request
      if (!offerId || !sdp) {
        return reply.code(400).send({ error: "offerId and sdp are required" });
      }

      const result = await this.webRTCService.createAnswer(offerId, sdp);
      reply.code(201).send(result);
    } catch (error: any) {
      if (error.message === "Offer not found") {
        reply.code(404).send({ error: error.message });
      } else {
        reply.code(500).send({ error: error.message });
      }
    }
  }

  private async exchangeCandidates(
    request: FastifyRequest,
    reply: FastifyReply,
  ) {
    try {
      const { sessionId, candidate } = request.body as any;

      // Validate request
      if (!sessionId || !candidate) {
        return reply
          .code(400)
          .send({ error: "sessionId and candidate are required" });
      }

      await this.webRTCService.exchangeCandidates(sessionId, candidate);
      reply.send({ message: "ICE candidate exchanged successfully" });
    } catch (error: any) {
      if (error.message === "Session not found") {
        reply.code(404).send({ error: error.message });
      } else {
        reply.code(500).send({ error: error.message });
      }
    }
  }
}
