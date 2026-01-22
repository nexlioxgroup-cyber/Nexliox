import { Template } from "../../domain/models/Draft";
import { TemplateRepository } from "../../domain/repositories/TemplateRepository";
import {
  templateCreationCounter,
  templateDeletionCounter,
  templateUsageCounter,
} from "../../infrastructure/telemetry/metrics";
import { StructuredLogger } from "../../infrastructure/logging/logger";
import {
  NotFoundError,
  InternalServerError,
} from "../../domain/errors/CustomError";

export interface TemplateService {
  createTemplate(
    ownerId: string,
    metadata?: Record<string, any>,
  ): Promise<Template>;
  getTemplateById(id: string): Promise<Template | null>;
  getTemplatesByOwnerId(ownerId: string): Promise<Template[]>;
  getPublicTemplates(): Promise<Template[]>;
  updateTemplate(
    id: string,
    updates: Partial<Omit<Template, "id" | "createdAt" | "ownerId">>,
  ): Promise<Template>;
  deleteTemplate(id: string): Promise<boolean>;
  incrementTemplateUsage(id: string): Promise<Template>;
}

export class TemplateServiceImpl implements TemplateService {
  constructor(private templateRepository: TemplateRepository) {}

  async createTemplate(
    ownerId: string,
    metadata?: Record<string, any>,
  ): Promise<Template> {
    StructuredLogger.info("Creating template", {
      ownerId,
      hasMetadata: !!metadata,
    });

    const template = await this.templateRepository.create({
      ownerId,
      public: false,
      metadata,
    });

    // Record metric
    templateCreationCounter.add(1, { owner_id: ownerId });

    StructuredLogger.info("Template created successfully", {
      templateId: template.id,
      ownerId,
    });

    return template;
  }

  async getTemplateById(id: string): Promise<Template | null> {
    try {
      return await this.templateRepository.findById(id);
    } catch (error) {
      StructuredLogger.error("Failed to retrieve template by ID", {
        error: (error as Error).message,
        templateId: id,
      });
      throw new InternalServerError("Failed to retrieve template", {
        cause: error,
      });
    }
  }

  async getTemplatesByOwnerId(ownerId: string): Promise<Template[]> {
    return this.templateRepository.findByOwnerId(ownerId);
  }

  async getPublicTemplates(): Promise<Template[]> {
    return this.templateRepository.findPublic();
  }

  async updateTemplate(
    id: string,
    updates: Partial<Omit<Template, "id" | "createdAt" | "ownerId">>,
  ): Promise<Template> {
    try {
      return await this.templateRepository.update(id, updates);
    } catch (error: any) {
      if (error.message === "Template not found") {
        throw new NotFoundError("Template not found", { templateId: id });
      }
      StructuredLogger.error("Failed to update template", {
        error: error.message,
        templateId: id,
      });
      throw new InternalServerError("Failed to update template", {
        cause: error,
      });
    }
  }

  async deleteTemplate(id: string): Promise<boolean> {
    StructuredLogger.info("Deleting template", { templateId: id });

    const result = await this.templateRepository.delete(id);

    // Record metric
    if (result) {
      templateDeletionCounter.add(1);
      StructuredLogger.info("Template deleted successfully", {
        templateId: id,
      });
    } else {
      StructuredLogger.warn("Template not found for deletion", {
        templateId: id,
      });
    }

    return result;
  }

  async incrementTemplateUsage(id: string): Promise<Template> {
    StructuredLogger.info("Incrementing template usage", { templateId: id });

    const template = await this.templateRepository.incrementUsageCount(id);

    // Record metric
    templateUsageCounter.add(1, { template_id: id });

    StructuredLogger.info("Template usage incremented", {
      templateId: id,
      usageCount: template.usageCount,
    });

    return template;
  }
}
