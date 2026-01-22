import { FastifyRequest, FastifyReply } from "fastify";
import { AnalyticsService } from "../../application/services/AnalyticsService";
import { CreatorService } from "../../application/services/CreatorService";
import { EventType } from "../../domain/models/CreatorEvent";
import Joi from "joi";

interface GetProLinkAnalyticsRequest {
  creatorId: string;
  range: string;
}

export class ProLinkController {
  constructor(
    private analyticsService: AnalyticsService,
    private creatorService: CreatorService,
  ) {}

  async getProLinkAnalytics(
    request: FastifyRequest<{ Querystring: GetProLinkAnalyticsRequest }>,
    reply: FastifyReply,
  ) {
    // Validate query
    const schema = Joi.object({
      creatorId: Joi.string().required(),
      range: Joi.string().optional().default("7d"),
    });

    const { error, value } = schema.validate(request.query);
    if (error) {
      return reply
        .status(400)
        .send({ error: "Validation error", details: error.details });
    }

    try {
      const { creatorId, range } = value;
      
      // Verify that the creator exists and has access to ProLink analytics
      const creator = await this.creatorService.getCreator(creatorId);
      if (!creator) {
        return reply.status(404).send({ error: "Creator not found" });
      }
      
      if (!creator.analyticsSettings?.proLinkEnabled) {
        return reply.status(403).send({ error: "ProLink analytics not enabled for this creator" });
      }

      // Log the analytics view event
      await this.analyticsService.logCreatorEvent(
        creatorId,
        EventType.PROLINK_ANALYTICS_VIEWED,
        { range, timestamp: new Date().toISOString() },
      );

      const analytics = await this.analyticsService.getProLinkAnalytics(
        creatorId,
        range,
      );
      
      return reply.send(analytics);
    } catch (error: any) {
      request.server.log.error("Error getting ProLink analytics:", error);
      return reply.status(503).send({ 
        error: "Service temporarily unavailable",
        message: "Unable to retrieve ProLink analytics data at this time"
      });
    }
  }

  async getCreatorCoins(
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
      const { id: creatorId } = request.params;

      // Verify that the creator exists
      const creator = await this.creatorService.getCreator(creatorId);
      if (!creator) {
        return reply.status(404).send({ error: "Creator not found" });
      }
      
      if (!creator.analyticsSettings?.proLinkEnabled) {
        return reply.status(403).send({ error: "ProLink analytics not enabled for this creator" });
      }

      const coins = await this.analyticsService.getCreatorCoins(creatorId);
      
      return reply.send({ coins });
    } catch (error: any) {
      request.server.log.error("Error getting creator coins:", error);
      return reply.status(503).send({ 
        error: "Service temporarily unavailable",
        message: "Unable to retrieve creator coins at this time"
      });
    }
  }

  async addCreatorCoins(
    request: FastifyRequest<{ 
      Params: { id: string }; 
      Body: { amount: number; reason: string } 
    }>,
    reply: FastifyReply,
  ) {
    // Validate params and body
    const paramSchema = Joi.object({
      id: Joi.string().required(),
    });
    
    const bodySchema = Joi.object({
      amount: Joi.number().positive().required(),
      reason: Joi.string().required(),
    });

    const { error: paramError } = paramSchema.validate(request.params);
    const { error: bodyError } = bodySchema.validate(request.body);
    
    if (paramError || bodyError) {
      const errors = [...(paramError ? paramError.details : []), ...(bodyError ? bodyError.details : [])];
      return reply
        .status(400)
        .send({ error: "Validation error", details: errors });
    }

    try {
      const { id: creatorId } = request.params;
      const { amount, reason } = request.body;

      // Verify that the creator exists
      const creator = await this.creatorService.getCreator(creatorId);
      if (!creator) {
        return reply.status(404).send({ error: "Creator not found" });
      }
      
      if (!creator.analyticsSettings?.proLinkEnabled) {
        return reply.status(403).send({ error: "ProLink analytics not enabled for this creator" });
      }

      const event = await this.analyticsService.addCreatorCoins(
        creatorId,
        amount,
        reason,
      );
      
      // Update the creator's coin count in the creator model as well
      await this.creatorService.addCreatorCoins(creatorId, amount);
      
      return reply.status(201).send(event);
    } catch (error: any) {
      request.server.log.error("Error adding creator coins:", error);
      return reply.status(503).send({ 
        error: "Service temporarily unavailable",
        message: "Unable to add creator coins at this time"
      });
    }
  }

  async spendCreatorCoins(
    request: FastifyRequest<{ 
      Params: { id: string }; 
      Body: { amount: number; reason: string } 
    }>,
    reply: FastifyReply,
  ) {
    // Validate params and body
    const paramSchema = Joi.object({
      id: Joi.string().required(),
    });
    
    const bodySchema = Joi.object({
      amount: Joi.number().positive().required(),
      reason: Joi.string().required(),
    });

    const { error: paramError } = paramSchema.validate(request.params);
    const { error: bodyError } = bodySchema.validate(request.body);
    
    if (paramError || bodyError) {
      const errors = [...(paramError ? paramError.details : []), ...(bodyError ? bodyError.details : [])];
      return reply
        .status(400)
        .send({ error: "Validation error", details: errors });
    }

    try {
      const { id: creatorId } = request.params;
      const { amount, reason } = request.body;

      // Verify that the creator exists
      const creator = await this.creatorService.getCreator(creatorId);
      if (!creator) {
        return reply.status(404).send({ error: "Creator not found" });
      }
      
      if (!creator.analyticsSettings?.proLinkEnabled) {
        return reply.status(403).send({ error: "ProLink analytics not enabled for this creator" });
      }

      const event = await this.analyticsService.spendCreatorCoins(
        creatorId,
        amount,
        reason,
      );
      
      // Update the creator's coin count in the creator model as well
      await this.creatorService.spendCreatorCoins(creatorId, amount);
      
      return reply.status(201).send(event);
    } catch (error: any) {
      request.server.log.error("Error spending creator coins:", error);
      return reply.status(503).send({ 
        error: "Service temporarily unavailable",
        message: "Unable to spend creator coins at this time"
      });
    }
  }

  async completeProQuest(
    request: FastifyRequest<{ 
      Params: { id: string }; 
      Body: { questId: string } 
    }>,
    reply: FastifyReply,
  ) {
    // Validate params and body
    const paramSchema = Joi.object({
      id: Joi.string().required(),
    });
    
    const bodySchema = Joi.object({
      questId: Joi.string().required(),
    });

    const { error: paramError } = paramSchema.validate(request.params);
    const { error: bodyError } = bodySchema.validate(request.body);
    
    if (paramError || bodyError) {
      const errors = [...(paramError ? paramError.details : []), ...(bodyError ? bodyError.details : [])];
      return reply
        .status(400)
        .send({ error: "Validation error", details: errors });
    }

    try {
      const { id: creatorId } = request.params;
      const { questId } = request.body;

      // Verify that the creator exists
      const creator = await this.creatorService.getCreator(creatorId);
      if (!creator) {
        return reply.status(404).send({ error: "Creator not found" });
      }
      
      if (!creator.analyticsSettings?.proLinkEnabled) {
        return reply.status(403).send({ error: "ProLink analytics not enabled for this creator" });
      }

      const event = await this.analyticsService.completeProQuest(
        creatorId,
        questId,
      );
      
      return reply.status(201).send(event);
    } catch (error: any) {
      request.server.log.error("Error completing pro quest:", error);
      return reply.status(503).send({ 
        error: "Service temporarily unavailable",
        message: "Unable to complete pro quest at this time"
      });
    }
  }

  async claimReward(
    request: FastifyRequest<{ 
      Params: { id: string }; 
      Body: { rewardId: string } 
    }>,
    reply: FastifyReply,
  ) {
    // Validate params and body
    const paramSchema = Joi.object({
      id: Joi.string().required(),
    });
    
    const bodySchema = Joi.object({
      rewardId: Joi.string().required(),
    });

    const { error: paramError } = paramSchema.validate(request.params);
    const { error: bodyError } = bodySchema.validate(request.body);
    
    if (paramError || bodyError) {
      const errors = [...(paramError ? paramError.details : []), ...(bodyError ? bodyError.details : [])];
      return reply
        .status(400)
        .send({ error: "Validation error", details: errors });
    }

    try {
      const { id: creatorId } = request.params;
      const { rewardId } = request.body;

      // Verify that the creator exists
      const creator = await this.creatorService.getCreator(creatorId);
      if (!creator) {
        return reply.status(404).send({ error: "Creator not found" });
      }
      
      if (!creator.analyticsSettings?.proLinkEnabled) {
        return reply.status(403).send({ error: "ProLink analytics not enabled for this creator" });
      }

      const event = await this.analyticsService.claimReward(
        creatorId,
        rewardId,
      );
      
      return reply.status(201).send(event);
    } catch (error: any) {
      request.server.log.error("Error claiming reward:", error);
      return reply.status(503).send({ 
        error: "Service temporarily unavailable",
        message: "Unable to claim reward at this time"
      });
    }
  }
}