import { FastifyInstance, FastifyRequest, FastifyReply } from "fastify";
import { TemplateService } from "../../application/services/TemplateService";
import { authenticate, authorize } from "../../infrastructure/middleware/auth";
import { validate } from "../../infrastructure/middleware/validation";
import {
  createTemplateSchema,
  updateTemplateSchema,
  getTemplateSchema,
  getUserTemplatesSchema,
  deleteTemplateSchema,
  incrementTemplateUsageSchema,
} from "../../infrastructure/validation/schemas";
import { StructuredLogger } from "../../infrastructure/logging/logger";
import {
  NotFoundError,
  InternalServerError,
} from "../../domain/errors/CustomError";

interface CreateTemplateRequest {
  ownerId: string;
  metadata?: Record<string, any>;
}

interface UpdateTemplateRequest {
  public?: boolean;
  metadata?: Record<string, any>;
}

export class TemplateController {
  constructor(private templateService: TemplateService) {}

  async registerRoutes(app: FastifyInstance): Promise<void> {
    app.post(
      "/templates",
      { preHandler: [authenticate, validate(createTemplateSchema)] },
      this.createTemplate.bind(this),
    );
    app.get(
      "/templates/:id",
      { preHandler: [authenticate, validate(getTemplateSchema)] },
      this.getTemplateById.bind(this),
    );
    app.get(
      "/templates/user/:ownerId",
      {
        preHandler: [
          authenticate,
          authorize(["user", "admin"]),
          validate(getUserTemplatesSchema),
        ],
      },
      this.getTemplatesByOwnerId.bind(this),
    );
    app.get("/templates/public", this.getPublicTemplates.bind(this));
    app.put(
      "/templates/:id",
      { preHandler: [authenticate, validate(updateTemplateSchema)] },
      this.updateTemplate.bind(this),
    );
    app.delete(
      "/templates/:id",
      { preHandler: [authenticate, validate(deleteTemplateSchema)] },
      this.deleteTemplate.bind(this),
    );
    app.post(
      "/templates/:id/increment-usage",
      { preHandler: [authenticate, validate(incrementTemplateUsageSchema)] },
      this.incrementTemplateUsage.bind(this),
    );
  }

  private async createTemplate(
    request: FastifyRequest,
    reply: FastifyReply,
  ): Promise<void> {
    try {
      const body = request.body as CreateTemplateRequest;
      const { ownerId, metadata } = body;

      StructuredLogger.info("Creating template via API", {
        ownerId,
        hasMetadata: !!metadata,
      });

      const template = await this.templateService.createTemplate(
        ownerId,
        metadata,
      );
      reply.status(201).send({ template });

      StructuredLogger.info("Template created via API successfully", {
        templateId: template.id,
        ownerId,
      });
    } catch (error) {
      StructuredLogger.error("Failed to create template via API", {
        error: (error as Error).message,
      });
      reply.status(500).send({ error: "Failed to create template" });
    }
  }

  private async getTemplateById(
    request: FastifyRequest,
    reply: FastifyReply,
  ): Promise<void> {
    const params = request.params as { id: string };

    try {
      StructuredLogger.info("Retrieving template by ID via API", {
        templateId: params.id,
      });
      const template = await this.templateService.getTemplateById(params.id);
      if (!template) {
        throw new NotFoundError("Template not found", {
          templateId: params.id,
        });
      }
      reply.send({ template });
      StructuredLogger.info("Template retrieved successfully", {
        templateId: params.id,
      });
    } catch (error) {
      if (error instanceof NotFoundError) {
        throw error;
      }
      StructuredLogger.error("Failed to retrieve template by ID via API", {
        error: (error as Error).message,
        templateId: params.id,
      });
      throw new InternalServerError("Failed to retrieve template", {
        cause: error,
      });
    }
  }

  private async getTemplatesByOwnerId(
    request: FastifyRequest,
    reply: FastifyReply,
  ): Promise<void> {
    try {
      const params = request.params as { ownerId: string };
      const templates = await this.templateService.getTemplatesByOwnerId(
        params.ownerId,
      );
      reply.send({ templates });
    } catch (error) {
      reply.status(500).send({ error: "Failed to retrieve templates" });
    }
  }

  private async getPublicTemplates(
    request: FastifyRequest<{}>,
    reply: FastifyReply,
  ): Promise<void> {
    try {
      const templates = await this.templateService.getPublicTemplates();
      reply.send({ templates });
    } catch (error) {
      reply.status(500).send({ error: "Failed to retrieve public templates" });
    }
  }

  private async updateTemplate(
    request: FastifyRequest,
    reply: FastifyReply,
  ): Promise<void> {
    try {
      const params = request.params as { id: string };
      const body = request.body as UpdateTemplateRequest;
      const template = await this.templateService.updateTemplate(
        params.id,
        body,
      );
      reply.send({ template });
    } catch (error) {
      reply.status(500).send({ error: "Failed to update template" });
    }
  }

  private async deleteTemplate(
    request: FastifyRequest,
    reply: FastifyReply,
  ): Promise<void> {
    const params = request.params as { id: string };

    try {
      StructuredLogger.info("Deleting template via API", {
        templateId: params.id,
      });

      const result = await this.templateService.deleteTemplate(params.id);
      if (!result) {
        StructuredLogger.warn("Template not found for deletion via API", {
          templateId: params.id,
        });
        reply.status(404).send({ error: "Template not found" });
        return;
      }
      reply.send({ message: "Template deleted successfully" });
      StructuredLogger.info("Template deleted via API successfully", {
        templateId: params.id,
      });
    } catch (error) {
      StructuredLogger.error("Failed to delete template via API", {
        error: (error as Error).message,
        templateId: params.id,
      });
      reply.status(500).send({ error: "Failed to delete template" });
    }
  }

  private async incrementTemplateUsage(
    request: FastifyRequest,
    reply: FastifyReply,
  ): Promise<void> {
    const params = request.params as { id: string };

    try {
      StructuredLogger.info("Incrementing template usage via API", {
        templateId: params.id,
      });

      const template = await this.templateService.incrementTemplateUsage(
        params.id,
      );
      reply.send({ template });

      StructuredLogger.info("Template usage incremented via API successfully", {
        templateId: params.id,
        usageCount: template.usageCount,
      });
    } catch (error) {
      StructuredLogger.error("Failed to increment template usage via API", {
        error: (error as Error).message,
        templateId: params.id,
      });
      throw new InternalServerError("Failed to increment template usage", {
        cause: error,
      });
    }
  }
}
