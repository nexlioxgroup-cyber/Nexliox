import { FastifyInstance, FastifyRequest, FastifyReply } from "fastify";
import { AnalyticsService } from "../../application/services/AnalyticsService";
import { CreatorService } from "../../application/services/CreatorService";
import { EventType } from "../../domain/models/CreatorEvent";
import Joi from "joi";

interface GetVisionDeskAnalyticsRequest {
  creatorId: string;
  range: string;
}

export class VisionDeskController {
  constructor(
    private analyticsService: AnalyticsService,
    private creatorService: CreatorService,
  ) {}

  async getVisionDeskAnalytics(
    request: FastifyRequest<{ Querystring: GetVisionDeskAnalyticsRequest }>,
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
      
      // Verify that the creator exists and has access to VisionDesk analytics
      const creator = await this.creatorService.getCreator(creatorId);
      if (!creator) {
        return reply.status(404).send({ error: "Creator not found" });
      }
      
      if (!creator.analyticsSettings?.visionDeskEnabled) {
        return reply.status(403).send({ error: "VisionDesk analytics not enabled for this creator" });
      }

      // Log the analytics view event
      await this.analyticsService.logCreatorEvent(
        creatorId,
        EventType.VISIONDESK_ANALYTICS_VIEWED,
        { range, timestamp: new Date().toISOString() },
      );

      const analytics = await this.analyticsService.getVisionDeskAnalytics(
        creatorId,
        range,
      );
      
      return reply.send(analytics);
    } catch (error: any) {
      request.server.log.error("Error getting VisionDesk analytics:", error);
      return reply.status(503).send({ 
        error: "Service temporarily unavailable",
        message: "Unable to retrieve VisionDesk analytics data at this time"
      });
    }
  }

  async recordView(
    request: FastifyRequest<{ 
      Params: { id: string }; 
      Body: { contentId: string; contentType: string } 
    }>,
    reply: FastifyReply,
  ) {
    // Validate params and body
    const paramSchema = Joi.object({
      id: Joi.string().required(),
    });
    
    const bodySchema = Joi.object({
      contentId: Joi.string().required(),
      contentType: Joi.string().required(),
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
      const { contentId, contentType } = request.body;

      // Verify that the creator exists
      const creator = await this.creatorService.getCreator(creatorId);
      if (!creator) {
        return reply.status(404).send({ error: "Creator not found" });
      }
      
      if (!creator.analyticsSettings?.visionDeskEnabled) {
        return reply.status(403).send({ error: "VisionDesk analytics not enabled for this creator" });
      }

      const event = await this.analyticsService.recordView(
        creatorId,
        contentId,
        contentType,
      );
      
      return reply.status(201).send(event);
    } catch (error: any) {
      request.server.log.error("Error recording view:", error);
      return reply.status(503).send({ 
        error: "Service temporarily unavailable",
        message: "Unable to record view at this time"
      });
    }
  }

  async recordEngagement(
    request: FastifyRequest<{ 
      Params: { id: string }; 
      Body: { engagementType: string; value: number } 
    }>,
    reply: FastifyReply,
  ) {
    // Validate params and body
    const paramSchema = Joi.object({
      id: Joi.string().required(),
    });
    
    const bodySchema = Joi.object({
      engagementType: Joi.string().required(),
      value: Joi.number().required(),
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
      const { engagementType, value } = request.body;

      // Verify that the creator exists
      const creator = await this.creatorService.getCreator(creatorId);
      if (!creator) {
        return reply.status(404).send({ error: "Creator not found" });
      }
      
      if (!creator.analyticsSettings?.visionDeskEnabled) {
        return reply.status(403).send({ error: "VisionDesk analytics not enabled for this creator" });
      }

      const event = await this.analyticsService.recordEngagement(
        creatorId,
        engagementType,
        value,
      );
      
      return reply.status(201).send(event);
    } catch (error: any) {
      request.server.log.error("Error recording engagement:", error);
      return reply.status(503).send({ 
        error: "Service temporarily unavailable",
        message: "Unable to record engagement at this time"
      });
    }
  }
}