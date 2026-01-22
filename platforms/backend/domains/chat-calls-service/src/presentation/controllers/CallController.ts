import { FastifyInstance, FastifyRequest, FastifyReply } from "fastify";
import { CallService } from "../../application/services/CallService";
import {
  authenticate,
  authorize,
  requireConversationMembership,
  UserRole,
} from "../middleware/rbac.middleware";
import {
  CallQualityMetrics,
  QoSAction,
} from "../../application/services/CallQualityService";

export class CallController {
  constructor(private readonly callService: CallService) {}

  async registerRoutes(fastify: FastifyInstance): Promise<void> {
    // Start a new call
    fastify.post("/calls", {
      preHandler: [
        authenticate,
        requireConversationMembership("conversationId"),
      ],
      handler: this.startCall.bind(this),
    });

    // Get call session by ID
    fastify.get("/calls/:id", {
      preHandler: [authenticate, requireConversationMembership()],
      handler: this.getCallSessionById.bind(this),
    });

    // Update call session
    fastify.put("/calls/:id", {
      preHandler: [authenticate, requireConversationMembership()],
      handler: this.updateCallSession.bind(this),
    });

    // End call session
    fastify.delete("/calls/:id", {
      preHandler: [authenticate, requireConversationMembership()],
      handler: this.endCall.bind(this),
    });

    // Add recording to call
    fastify.post("/calls/:id/recording", {
      preHandler: [authenticate, requireConversationMembership()],
      handler: this.addRecordingToCall.bind(this),
    });

    // Record call quality metrics
    fastify.post("/calls/:id/metrics", {
      preHandler: [authenticate, requireConversationMembership()],
      handler: this.recordCallMetrics.bind(this),
    });

    // Get call quality metrics
    fastify.get("/calls/:id/metrics", {
      preHandler: [authenticate, requireConversationMembership()],
      handler: this.getCallMetrics.bind(this),
    });

    // Get QoS actions
    fastify.get("/calls/:id/qos-actions", {
      preHandler: [authenticate, requireConversationMembership()],
      handler: this.getQoSActions.bind(this),
    });
  }

  private async startCall(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { conversationId, initiatorId, participants } = request.body as any;
      const callSession = await this.callService.startCall(
        conversationId,
        initiatorId,
        participants,
      );
      reply.code(201).send(callSession);
    } catch (error: any) {
      reply.code(500).send({ error: error.message });
    }
  }

  private async getCallSessionById(
    request: FastifyRequest,
    reply: FastifyReply,
  ) {
    try {
      const { id } = request.params as any;
      const callSession = await this.callService.getCallSessionById(id);
      if (callSession) {
        reply.send(callSession);
      } else {
        reply.code(404).send({ error: "Call session not found" });
      }
    } catch (error: any) {
      reply.code(500).send({ error: error.message });
    }
  }

  private async updateCallSession(
    request: FastifyRequest,
    reply: FastifyReply,
  ) {
    try {
      const { id } = request.params as any;
      const updates = request.body as any;
      const callSession = await this.callService.updateCallSession(id, updates);
      reply.send(callSession);
    } catch (error: any) {
      reply.code(500).send({ error: error.message });
    }
  }

  private async endCall(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { id } = request.params as any;
      const callSession = await this.callService.endCall(id);
      reply.send(callSession);
    } catch (error: any) {
      reply.code(500).send({ error: error.message });
    }
  }

  private async addRecordingToCall(
    request: FastifyRequest,
    reply: FastifyReply,
  ) {
    try {
      const { id } = request.params as any;
      const { recordingRef } = request.body as any;
      const callSession = await this.callService.addRecordingToCall(
        id,
        recordingRef,
      );
      reply.send(callSession);
    } catch (error: any) {
      reply.code(500).send({ error: error.message });
    }
  }

  private async recordCallMetrics(
    request: FastifyRequest,
    reply: FastifyReply,
  ) {
    try {
      const { id } = request.params as any;
      const metrics = request.body as CallQualityMetrics;

      // Validate required fields
      if (
        typeof metrics.packetLoss !== "number" ||
        typeof metrics.rtt !== "number" ||
        typeof metrics.jitter !== "number" ||
        typeof metrics.bitrate !== "number"
      ) {
        return reply.code(400).send({ error: "Invalid metrics data" });
      }

      const qosAction = await this.callService.recordCallMetrics(id, metrics);

      reply.send({
        message: "Metrics recorded successfully",
        qosAction: qosAction,
      });
    } catch (error: any) {
      reply.code(500).send({ error: error.message });
    }
  }

  private async getCallMetrics(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { id } = request.params as any;
      const { limit } = request.query as { limit?: number };

      const metrics = await this.callService.getCallMetrics(id, limit);
      reply.send(metrics);
    } catch (error: any) {
      reply.code(500).send({ error: error.message });
    }
  }

  private async getQoSActions(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { id } = request.params as any;

      const actions = await this.callService.getQoSActions(id);
      reply.send(actions);
    } catch (error: any) {
      reply.code(500).send({ error: error.message });
    }
  }
}
