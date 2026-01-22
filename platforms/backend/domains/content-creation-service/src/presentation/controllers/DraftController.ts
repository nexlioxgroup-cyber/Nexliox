import { FastifyInstance, FastifyRequest, FastifyReply } from "fastify";
import { DraftService } from "../../application/services/DraftService";
import { authenticate, authorize } from "../../infrastructure/middleware/auth";
import { validate } from "../../infrastructure/middleware/validation";
import {
  createDraftSchema,
  updateDraftSchema,
  getDraftSchema,
  getUserDraftsSchema,
  deleteDraftSchema,
  cleanupExpiredDraftsSchema,
} from "../../infrastructure/validation/schemas";
import { StructuredLogger } from "../../infrastructure/logging/logger";
import {
  NotFoundError,
  InternalServerError,
} from "../../domain/errors/CustomError";
import { ResponseValidator } from "../../infrastructure/validation/responseValidator";

interface CreateDraftRequest {
  userId: string;
  spec: Record<string, any>;
}

interface UpdateDraftRequest {
  spec?: Record<string, any>;
  version?: number;
}

export class DraftController {
  constructor(private draftService: DraftService) {}

  async registerRoutes(app: FastifyInstance): Promise<void> {
    app.post(
      "/drafts",
      { preHandler: [authenticate, validate(createDraftSchema)] },
      this.createDraft.bind(this),
    );
    app.get(
      "/drafts/:id",
      { preHandler: [authenticate, validate(getDraftSchema)] },
      this.getDraftById.bind(this),
    );
    app.get(
      "/drafts/user/:userId",
      {
        preHandler: [
          authenticate,
          authorize(["user", "admin"]),
          validate(getUserDraftsSchema),
        ],
      },
      this.getDraftsByUserId.bind(this),
    );
    app.put(
      "/drafts/:id",
      { preHandler: [authenticate, validate(updateDraftSchema)] },
      this.updateDraft.bind(this),
    );
    app.delete(
      "/drafts/:id",
      { preHandler: [authenticate, validate(deleteDraftSchema)] },
      this.deleteDraft.bind(this),
    );
    app.post(
      "/drafts/cleanup-expired",
      {
        preHandler: [
          authenticate,
          authorize(["admin"]),
          validate(cleanupExpiredDraftsSchema),
        ],
      },
      this.cleanupExpiredDrafts.bind(this),
    );
  }

  private async createDraft(
    request: FastifyRequest,
    reply: FastifyReply,
  ): Promise<void> {
    try {
      const body = request.body as CreateDraftRequest;
      const { userId, spec } = body;

      StructuredLogger.info("Creating draft via API", {
        userId,
        specSize: JSON.stringify(spec).length,
      });

      const draft = await this.draftService.createDraft(userId, spec);

      // Validate response
      const response = { draft };
      const validation = ResponseValidator.validateResponse(
        response,
        {}, // Schema would be defined based on OpenAPI spec
        "/drafts",
        "POST",
      );

      if (!validation.isValid) {
        StructuredLogger.warn("Response validation failed for create draft", {
          errors: validation.errors,
          draftId: draft.id,
        });
      }

      reply.status(201).send(response);

      StructuredLogger.info("Draft created via API successfully", {
        draftId: draft.id,
        userId,
      });
    } catch (error) {
      StructuredLogger.error("Failed to create draft via API", {
        error: (error as Error).message,
      });
      throw new InternalServerError("Failed to create draft", { cause: error });
    }
  }

  private async getDraftById(
    request: FastifyRequest,
    reply: FastifyReply,
  ): Promise<void> {
    const params = request.params as { id: string };

    try {
      const draft = await this.draftService.getDraftById(params.id);
      if (!draft) {
        throw new NotFoundError("Draft not found", { draftId: params.id });
      }
      reply.send({ draft });
    } catch (error) {
      if (error instanceof NotFoundError) {
        throw error;
      }
      StructuredLogger.error("Failed to retrieve draft via API", {
        error: (error as Error).message,
        draftId: params.id,
      });
      throw new InternalServerError("Failed to retrieve draft", {
        cause: error,
      });
    }
  }

  private async getDraftsByUserId(
    request: FastifyRequest,
    reply: FastifyReply,
  ): Promise<void> {
    const params = request.params as { userId: string };

    try {
      StructuredLogger.info("Retrieving drafts by user ID via API", {
        userId: params.userId,
      });
      const drafts = await this.draftService.getDraftsByUserId(params.userId);
      reply.send({ drafts });
      StructuredLogger.info("Drafts retrieved successfully", {
        userId: params.userId,
        count: drafts.length,
      });
    } catch (error) {
      StructuredLogger.error("Failed to retrieve drafts by user ID via API", {
        error: (error as Error).message,
        userId: params.userId,
      });
      throw new InternalServerError("Failed to retrieve drafts for user", {
        cause: error,
      });
    }
  }

  private async updateDraft(
    request: FastifyRequest,
    reply: FastifyReply,
  ): Promise<void> {
    const params = request.params as { id: string };

    try {
      StructuredLogger.info("Updating draft via API", { draftId: params.id });
      const body = request.body as UpdateDraftRequest;
      const draft = await this.draftService.updateDraft(params.id, body);
      reply.send({ draft });
      StructuredLogger.info("Draft updated successfully", {
        draftId: params.id,
      });
    } catch (error) {
      StructuredLogger.error("Failed to update draft via API", {
        error: (error as Error).message,
        draftId: params.id,
      });
      throw new InternalServerError("Failed to update draft", { cause: error });
    }
  }

  private async deleteDraft(
    request: FastifyRequest,
    reply: FastifyReply,
  ): Promise<void> {
    const params = request.params as { id: string };

    try {
      StructuredLogger.info("Deleting draft via API", { draftId: params.id });

      const result = await this.draftService.deleteDraft(params.id);
      if (!result) {
        StructuredLogger.warn("Draft not found for deletion via API", {
          draftId: params.id,
        });
        reply.status(404).send({ error: "Draft not found" });
        return;
      }
      reply.send({ message: "Draft deleted successfully" });
      StructuredLogger.info("Draft deleted via API successfully", {
        draftId: params.id,
      });
    } catch (error) {
      StructuredLogger.error("Failed to delete draft via API", {
        error: (error as Error).message,
        draftId: params.id,
      });
      reply.status(500).send({ error: "Failed to delete draft" });
    }
  }

  private async cleanupExpiredDrafts(
    request: FastifyRequest,
    reply: FastifyReply,
  ): Promise<void> {
    try {
      StructuredLogger.info("Cleaning up expired drafts via API");

      const deletedCount = await this.draftService.cleanupExpiredDrafts();
      reply.send({
        message: `Cleaned up ${deletedCount} expired drafts`,
        deletedCount,
      });

      StructuredLogger.info("Expired drafts cleanup completed via API", {
        deletedCount,
      });
    } catch (error) {
      StructuredLogger.error("Failed to cleanup expired drafts via API", {
        error: (error as Error).message,
      });
      throw new InternalServerError("Failed to cleanup expired drafts", {
        cause: error,
      });
    }
  }
}
