import { FastifyRequest, FastifyReply } from "fastify";
import { AnalyticsService } from "../../application/services/AnalyticsService";
import { CreatorService } from "../../application/services/CreatorService";
import { EventType } from "../../domain/models/CreatorEvent";
import Joi from "joi";

interface GetPixoraAnalyticsRequest {
  creatorId: string;
  range: string;
}

export class PixoraController {
  constructor(
    private analyticsService: AnalyticsService,
    private creatorService: CreatorService,
  ) {}

  async getPixoraAnalytics(
    request: FastifyRequest<{ Querystring: GetPixoraAnalyticsRequest }>,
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
      
      // Verify that the creator exists and has access to Pixora analytics
      const creator = await this.creatorService.getCreator(creatorId);
      if (!creator) {
        return reply.status(404).send({ error: "Creator not found" });
      }
      
      if (!creator.analyticsSettings?.pixoraEnabled) {
        return reply.status(403).send({ error: "Pixora analytics not enabled for this creator" });
      }

      // Log the analytics view event
      await this.analyticsService.logCreatorEvent(
        creatorId,
        EventType.PIXORA_ANALYTICS_VIEWED,
        { range, timestamp: new Date().toISOString() },
      );

      const analytics = await this.analyticsService.getPixoraAnalytics(
        creatorId,
        range,
      );
      
      return reply.send(analytics);
    } catch (error: any) {
      request.server.log.error("Error getting Pixora analytics:", error);
      return reply.status(503).send({ 
        error: "Service temporarily unavailable",
        message: "Unable to retrieve Pixora analytics data at this time"
      });
    }
  }

  async getUnlockedFeatures(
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
      
      if (!creator.analyticsSettings?.pixoraEnabled) {
        return reply.status(403).send({ error: "Pixora analytics not enabled for this creator" });
      }

      const features = await this.analyticsService.getUnlockedFeatures(creatorId);
      
      return reply.send({ features });
    } catch (error: any) {
      request.server.log.error("Error getting unlocked features:", error);
      return reply.status(503).send({ 
        error: "Service temporarily unavailable",
        message: "Unable to retrieve unlocked features at this time"
      });
    }
  }

  async unlockFeature(
    request: FastifyRequest<{ 
      Params: { id: string }; 
      Body: { featureId: string; cost?: number } 
    }>,
    reply: FastifyReply,
  ) {
    // Validate params and body
    const paramSchema = Joi.object({
      id: Joi.string().required(),
    });
    
    const bodySchema = Joi.object({
      featureId: Joi.string().required(),
      cost: Joi.number().optional(),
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
      const { featureId, cost } = request.body;

      // Verify that the creator exists
      const creator = await this.creatorService.getCreator(creatorId);
      if (!creator) {
        return reply.status(404).send({ error: "Creator not found" });
      }
      
      if (!creator.analyticsSettings?.pixoraEnabled) {
        return reply.status(403).send({ error: "Pixora analytics not enabled for this creator" });
      }

      const event = await this.analyticsService.unlockCreatorFeature(
        creatorId,
        featureId,
        cost,
      );
      
      // Update the creator's unlocked features in the creator model as well
      await this.creatorService.unlockCreatorFeature(creatorId, featureId);
      
      return reply.status(201).send(event);
    } catch (error: any) {
      request.server.log.error("Error unlocking feature:", error);
      return reply.status(503).send({ 
        error: "Service temporarily unavailable",
        message: "Unable to unlock feature at this time"
      });
    }
  }

  async recordSkillRoomPurchase(
    request: FastifyRequest<{ 
      Params: { id: string }; 
      Body: { roomId: string; amount: number; currency: string } 
    }>,
    reply: FastifyReply,
  ) {
    // Validate params and body
    const paramSchema = Joi.object({
      id: Joi.string().required(),
    });
    
    const bodySchema = Joi.object({
      roomId: Joi.string().required(),
      amount: Joi.number().positive().required(),
      currency: Joi.string().required(),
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
      const { roomId, amount, currency } = request.body;

      // Verify that the creator exists
      const creator = await this.creatorService.getCreator(creatorId);
      if (!creator) {
        return reply.status(404).send({ error: "Creator not found" });
      }
      
      if (!creator.analyticsSettings?.pixoraEnabled) {
        return reply.status(403).send({ error: "Pixora analytics not enabled for this creator" });
      }

      const event = await this.analyticsService.recordSkillRoomPurchase(
        creatorId,
        roomId,
        amount,
        currency,
      );
      
      return reply.status(201).send(event);
    } catch (error: any) {
      request.server.log.error("Error recording skill room purchase:", error);
      return reply.status(503).send({ 
        error: "Service temporarily unavailable",
        message: "Unable to record skill room purchase at this time"
      });
    }
  }

  async recordSkillRoomEvent(
    request: FastifyRequest<{ 
      Params: { id: string }; 
      Body: { roomId: string; eventType: 'started' | 'completed' } 
    }>,
    reply: FastifyReply,
  ) {
    // Validate params and body
    const paramSchema = Joi.object({
      id: Joi.string().required(),
    });
    
    const bodySchema = Joi.object({
      roomId: Joi.string().required(),
      eventType: Joi.string().valid('started', 'completed').required(),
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
      const { roomId, eventType } = request.body;

      // Verify that the creator exists
      const creator = await this.creatorService.getCreator(creatorId);
      if (!creator) {
        return reply.status(404).send({ error: "Creator not found" });
      }
      
      if (!creator.analyticsSettings?.pixoraEnabled) {
        return reply.status(403).send({ error: "Pixora analytics not enabled for this creator" });
      }

      const event = await this.analyticsService.recordSkillRoomEvent(
        creatorId,
        roomId,
        eventType,
      );
      
      return reply.status(201).send(event);
    } catch (error: any) {
      request.server.log.error("Error recording skill room event:", error);
      return reply.status(503).send({ 
        error: "Service temporarily unavailable",
        message: "Unable to record skill room event at this time"
      });
    }
  }
}