import { Draft } from "../../domain/models/Draft";
import { DraftRepository } from "../../domain/repositories/DraftRepository";
import {
  draftCreationCounter,
  draftDeletionCounter,
} from "../../infrastructure/telemetry/metrics";
import { StructuredLogger } from "../../infrastructure/logging/logger";
import {
  NotFoundError,
  InternalServerError,
} from "../../domain/errors/CustomError";

export interface DraftService {
  createDraft(userId: string, spec: Record<string, any>): Promise<Draft>;
  getDraftById(id: string): Promise<Draft | null>;
  getDraftsByUserId(userId: string): Promise<Draft[]>;
  updateDraft(
    id: string,
    updates: Partial<Omit<Draft, "id" | "createdAt" | "userId">>,
  ): Promise<Draft>;
  deleteDraft(id: string): Promise<boolean>;
  cleanupExpiredDrafts(): Promise<number>;
}

export class DraftServiceImpl implements DraftService {
  constructor(private draftRepository: DraftRepository) {}

  async createDraft(userId: string, spec: Record<string, any>): Promise<Draft> {
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 30); // Default 30 days retention

    StructuredLogger.info("Creating draft", {
      userId,
      specSize: JSON.stringify(spec).length,
    });

    const draft = await this.draftRepository.create({
      userId,
      spec,
      version: 1,
      expiresAt,
    });

    // Record metric
    draftCreationCounter.add(1, { user_id: userId });

    StructuredLogger.info("Draft created successfully", {
      draftId: draft.id,
      userId,
    });

    return draft;
  }

  async getDraftById(id: string): Promise<Draft | null> {
    try {
      return await this.draftRepository.findById(id);
    } catch (error) {
      StructuredLogger.error("Failed to retrieve draft by ID", {
        error: (error as Error).message,
        draftId: id,
      });
      throw new InternalServerError("Failed to retrieve draft", {
        cause: error,
      });
    }
  }

  async getDraftsByUserId(userId: string): Promise<Draft[]> {
    return this.draftRepository.findByUserId(userId);
  }

  async updateDraft(
    id: string,
    updates: Partial<Omit<Draft, "id" | "createdAt" | "userId">>,
  ): Promise<Draft> {
    try {
      return await this.draftRepository.update(id, updates);
    } catch (error: any) {
      if (error.message === "Draft not found") {
        throw new NotFoundError("Draft not found", { draftId: id });
      }
      StructuredLogger.error("Failed to update draft", {
        error: error.message,
        draftId: id,
      });
      throw new InternalServerError("Failed to update draft", { cause: error });
    }
  }

  async deleteDraft(id: string): Promise<boolean> {
    StructuredLogger.info("Deleting draft", { draftId: id });

    try {
      const result = await this.draftRepository.delete(id);

      // Record metric
      if (result) {
        draftDeletionCounter.add(1);
        StructuredLogger.info("Draft deleted successfully", { draftId: id });
      } else {
        StructuredLogger.warn("Draft not found for deletion", { draftId: id });
      }

      return result;
    } catch (error: any) {
      StructuredLogger.error("Failed to delete draft", {
        error: error.message,
        draftId: id,
      });
      throw new InternalServerError("Failed to delete draft", { cause: error });
    }
  }

  async cleanupExpiredDrafts(): Promise<number> {
    try {
      const count = await this.draftRepository.deleteExpired();
      StructuredLogger.info("Expired drafts cleanup completed", {
        deletedCount: count,
      });
      return count;
    } catch (error) {
      StructuredLogger.error("Failed to cleanup expired drafts", {
        error: (error as Error).message,
      });
      throw new InternalServerError("Failed to cleanup expired drafts", {
        cause: error,
      });
    }
  }
}
