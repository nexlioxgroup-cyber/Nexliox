import { FastifyInstance, FastifyRequest, FastifyReply } from "fastify";
import { CreatorService } from "../../application/services/CreatorService";
import { ScheduleService } from "../../application/services/ScheduleService";
import { PayoutService } from "../../application/services/PayoutService";
import { AnalyticsService } from "../../application/services/AnalyticsService";
import { EventType } from "../../domain/models/CreatorEvent";
import { CreatorTier, KYCStatus } from "../../domain/models/Creator";
import { ScheduleStatus } from "../../domain/models/Schedule";
import { PayoutStatus } from "../../domain/models/PayoutRequest";
import Joi from "joi";

interface CreateCreatorRequest {
  userId: string;
  tier: string;
  kycStatus: string;
}

interface CreateScheduleRequest {
  creatorId: string;
  postSpec: Record<string, any>;
  scheduledAt: string;
  scheduleToken: string;
}

interface CreatePayoutRequest {
  creatorId: string;
  amount: number;
  currency: string;
}

interface GetAnalyticsRequest {
  creatorId: string;
  metric: string;
  range: string;
}

// Validation schemas
const createCreatorSchema = Joi.object({
  userId: Joi.string().required(),
  tier: Joi.string().valid("standard", "premium", "verified").required(),
  kycStatus: Joi.string()
    .valid("not_submitted", "pending", "verified", "rejected")
    .required(),
});

const createScheduleSchema = Joi.object({
  creatorId: Joi.string().required(),
  postSpec: Joi.object().required(),
  scheduledAt: Joi.date().iso().required(),
  scheduleToken: Joi.string().required(),
});

const createPayoutSchema = Joi.object({
  creatorId: Joi.string().required(),
  amount: Joi.number().positive().required(),
  currency: Joi.string().required(),
});

export class CreatorController {
  constructor(
    private creatorService: CreatorService,
    private scheduleService: ScheduleService,
    private payoutService: PayoutService,
    private analyticsService: AnalyticsService,
  ) {}

  async getCreator(
    request: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply,
  ) {
    // Validate params
    const schema = Joi.object({
      id: Joi.string().required(),
    });

    const { error } = schema.validate(request.params);
    if (error) {
      return reply
        .status(400)
        .send({ error: "Validation error", details: error.details });
    }

    try {
      const creator = await this.creatorService.getCreator(request.params.id);
      if (!creator) {
        return reply.status(404).send({ error: "Creator not found" });
      }
      return reply.status(200).send(creator);
    } catch (error: any) {
      request.server.log.error("Error getting creator:", error);
      return reply.status(503).send({ 
        error: "Service temporarily unavailable",
        message: "Unable to retrieve creator data at this time"
      });
    }
  }

  async createCreator(
    request: FastifyRequest<{ Body: CreateCreatorRequest }>,
    reply: FastifyReply,
  ) {
    // Validate body
    const { error, value } = createCreatorSchema.validate(request.body);
    if (error) {
      return reply
        .status(400)
        .send({ error: "Validation error", details: error.details });
    }

    try {
      const { userId, tier, kycStatus } = value;
      const creator = await this.creatorService.createCreator(
        userId,
        tier as CreatorTier,
        kycStatus as KYCStatus,
      );
      return reply.status(201).send(creator);
    } catch (error: any) {
      request.server.log.error("Error creating creator:", error);
      if (error.message && error.message.includes("Failed to create creator")) {
        return reply.status(503).send({ 
          error: "Service temporarily unavailable",
          message: "Unable to create creator at this time"
        });
      }
      return reply.status(500).send({ 
        error: "Internal server error",
        message: "An unexpected error occurred while creating the creator"
      });
    }
  }

  async getCreatorDashboard(
    request: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply,
  ) {
    // Validate params
    const schema = Joi.object({
      id: Joi.string().required(),
    });

    const { error } = schema.validate(request.params);
    if (error) {
      return reply
        .status(400)
        .send({ error: "Validation error", details: error.details });
    }

    try {
      const dashboard = await this.analyticsService.getCreatorDashboard(
        request.params.id,
      );
      return reply.status(200).send(dashboard);
    } catch (error: any) {
      request.server.log.error("Error getting creator dashboard:", error);
      return reply.status(503).send({ 
        error: "Service temporarily unavailable",
        message: "Unable to retrieve dashboard data at this time"
      });
    }
  }

  async getCreatorAnalytics(
    request: FastifyRequest<{ Querystring: GetAnalyticsRequest }>,
    reply: FastifyReply,
  ) {
    // Validate query
    const schema = Joi.object({
      creatorId: Joi.string().required(),
      metric: Joi.string().optional(),
      range: Joi.string().optional(),
    });

    const { error, value } = schema.validate(request.query);
    if (error) {
      return reply
        .status(400)
        .send({ error: "Validation error", details: error.details });
    }

    try {
      const { creatorId, metric, range } = value;
      const analytics = await this.analyticsService.getCreatorAnalytics(
        creatorId,
        metric,
        range,
      );
      return reply.status(200).send(analytics);
    } catch (error: any) {
      request.server.log.error("Error getting creator analytics:", error);
      return reply.status(503).send({ 
        error: "Service temporarily unavailable",
        message: "Unable to retrieve analytics data at this time"
      });
    }
  }

  async createSchedule(
    request: FastifyRequest<{ Body: CreateScheduleRequest }>,
    reply: FastifyReply,
  ) {
    // Validate body
    const { error, value } = createScheduleSchema.validate(request.body);
    if (error) {
      return reply
        .status(400)
        .send({ error: "Validation error", details: error.details });
    }

    try {
      const { creatorId, postSpec, scheduledAt, scheduleToken } = value;
      const schedule = await this.scheduleService.createSchedule(
        creatorId,
        postSpec,
        new Date(scheduledAt),
        scheduleToken,
      );
      return reply.status(201).send(schedule);
    } catch (error: any) {
      request.server.log.error("Error creating schedule:", error);
      return reply.status(503).send({ 
        error: "Service temporarily unavailable",
        message: "Unable to create schedule at this time"
      });
    }
  }

  async claimContent(
    request: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply,
  ) {
    // Validate params
    const schema = Joi.object({
      id: Joi.string().required(),
    });

    const { error } = schema.validate(request.params);
    if (error) {
      return reply
        .status(400)
        .send({ error: "Validation error", details: error.details });
    }

    try {
      // Log the content claim event
      await this.analyticsService.logCreatorEvent(
        request.params.id,
        EventType.CONTENT_CLAIMED,
        { claimedAt: new Date().toISOString() },
      );

      return reply.status(200).send({ message: "Content claimed successfully" });
    } catch (error: any) {
      request.server.log.error("Error claiming content:", error);
      return reply.status(503).send({ 
        error: "Service temporarily unavailable",
        message: "Unable to claim content at this time"
      });
    }
  }

  async getPayouts(
    request: FastifyRequest<{ Params: { id: string } }>,
    reply: FastifyReply,
  ) {
    // Validate params
    const schema = Joi.object({
      id: Joi.string().required(),
    });

    const { error } = schema.validate(request.params);
    if (error) {
      return reply
        .status(400)
        .send({ error: "Validation error", details: error.details });
    }

    try {
      const payouts = await this.payoutService.getPayoutRequestsByCreator(
        request.params.id,
      );
      return reply.status(200).send(payouts);
    } catch (error: any) {
      request.server.log.error("Error getting payouts:", error);
      return reply.status(503).send({ 
        error: "Service temporarily unavailable",
        message: "Unable to retrieve payout data at this time"
      });
    }
  }

  async initiatePayout(
    request: FastifyRequest<{ Body: CreatePayoutRequest }>,
    reply: FastifyReply,
  ) {
    // Validate body
    const { error, value } = createPayoutSchema.validate(request.body);
    if (error) {
      return reply
        .status(400)
        .send({ error: "Validation error", details: error.details });
    }

    try {
      const { creatorId, amount, currency } = value;
      const payout = await this.payoutService.createPayoutRequest(
        creatorId,
        amount,
        currency,
      );
      return reply.status(201).send(payout);
    } catch (error: any) {
      request.server.log.error("Error initiating payout:", error);
      return reply.status(503).send({ 
        error: "Service temporarily unavailable",
        message: "Unable to initiate payout at this time"
      });
    }
  }
}