import { FastifyInstance, FastifyRequest, FastifyReply } from "fastify";
import { AssetService } from "../../application/services/AssetService";
import { authenticate, authorize } from "../../infrastructure/middleware/auth";
import { validate } from "../../infrastructure/middleware/validation";
import {
  createAssetSchema,
  updateAssetSchema,
  getAssetSchema,
  deleteAssetSchema,
  createAssetJobSchema,
  updateAssetJobSchema,
  getAssetJobSchema,
  deleteAssetJobSchema,
} from "../../infrastructure/validation/schemas";
import { StructuredLogger } from "../../infrastructure/logging/logger";
import {
  NotFoundError,
  InternalServerError,
} from "../../domain/errors/CustomError";

interface CreateAssetRequest {
  storageRef: string;
  metadata?: Record<string, any>;
  licenseInfo?: Record<string, any>;
}

interface UpdateAssetRequest {
  metadata?: Record<string, any>;
  licenseInfo?: Record<string, any>;
}

interface CreateAssetJobRequest {
  jobType: string;
}

export class AssetController {
  constructor(private assetService: AssetService) {}

  async registerRoutes(app: FastifyInstance): Promise<void> {
    app.post(
      "/assets",
      { preHandler: [authenticate, validate(createAssetSchema)] },
      this.createAsset.bind(this),
    );
    app.get(
      "/assets/:id",
      { preHandler: [authenticate, validate(getAssetSchema)] },
      this.getAssetById.bind(this),
    );
    app.put(
      "/assets/:id",
      { preHandler: [authenticate, validate(updateAssetSchema)] },
      this.updateAsset.bind(this),
    );
    app.delete(
      "/assets/:id",
      { preHandler: [authenticate, validate(deleteAssetSchema)] },
      this.deleteAsset.bind(this),
    );

    app.post(
      "/asset-jobs",
      { preHandler: [authenticate, validate(createAssetJobSchema)] },
      this.createAssetJob.bind(this),
    );
    app.get(
      "/asset-jobs/:id",
      { preHandler: [authenticate, validate(getAssetJobSchema)] },
      this.getAssetJobById.bind(this),
    );
    app.get(
      "/asset-jobs/pending",
      { preHandler: [authenticate, authorize(["admin", "worker"])] },
      this.getPendingJobs.bind(this),
    );
    app.put(
      "/asset-jobs/:id",
      { preHandler: [authenticate, validate(updateAssetJobSchema)] },
      this.updateAssetJob.bind(this),
    );
    app.delete(
      "/asset-jobs/:id",
      { preHandler: [authenticate, validate(deleteAssetJobSchema)] },
      this.deleteAssetJob.bind(this),
    );
  }

  private async createAsset(
    request: FastifyRequest,
    reply: FastifyReply,
  ): Promise<void> {
    try {
      const body = request.body as CreateAssetRequest;
      const { storageRef, metadata, licenseInfo } = body;

      StructuredLogger.info("Creating asset via API", {
        storageRef,
        hasMetadata: !!metadata,
        hasLicenseInfo: !!licenseInfo,
      });

      const asset = await this.assetService.createAsset(
        storageRef,
        metadata,
        licenseInfo,
      );
      reply.status(201).send({ asset });

      StructuredLogger.info("Asset created via API successfully", {
        assetId: asset.id,
        storageRef,
      });
    } catch (error) {
      StructuredLogger.error("Failed to create asset via API", {
        error: (error as Error).message,
      });
      reply.status(500).send({ error: "Failed to create asset" });
    }
  }

  private async getAssetById(
    request: FastifyRequest,
    reply: FastifyReply,
  ): Promise<void> {
    const params = request.params as { id: string };

    try {
      StructuredLogger.info("Retrieving asset by ID via API", {
        assetId: params.id,
      });
      const asset = await this.assetService.getAssetById(params.id);
      if (!asset) {
        throw new NotFoundError("Asset not found", { assetId: params.id });
      }
      reply.send({ asset });
      StructuredLogger.info("Asset retrieved successfully", {
        assetId: params.id,
      });
    } catch (error) {
      if (error instanceof NotFoundError) {
        throw error;
      }
      StructuredLogger.error("Failed to retrieve asset by ID via API", {
        error: (error as Error).message,
        assetId: params.id,
      });
      throw new InternalServerError("Failed to retrieve asset", {
        cause: error,
      });
    }
  }

  private async updateAsset(
    request: FastifyRequest,
    reply: FastifyReply,
  ): Promise<void> {
    try {
      const params = request.params as { id: string };
      const body = request.body as UpdateAssetRequest;
      const asset = await this.assetService.updateAsset(params.id, body);
      reply.send({ asset });
    } catch (error) {
      reply.status(500).send({ error: "Failed to update asset" });
    }
  }

  private async deleteAsset(
    request: FastifyRequest,
    reply: FastifyReply,
  ): Promise<void> {
    const params = request.params as { id: string };

    try {
      StructuredLogger.info("Deleting asset via API", { assetId: params.id });

      const result = await this.assetService.deleteAsset(params.id);
      if (!result) {
        StructuredLogger.warn("Asset not found for deletion via API", {
          assetId: params.id,
        });
        reply.status(404).send({ error: "Asset not found" });
        return;
      }
      reply.send({ message: "Asset deleted successfully" });
      StructuredLogger.info("Asset deleted via API successfully", {
        assetId: params.id,
      });
    } catch (error) {
      StructuredLogger.error("Failed to delete asset via API", {
        error: (error as Error).message,
        assetId: params.id,
      });
      reply.status(500).send({ error: "Failed to delete asset" });
    }
  }

  private async createAssetJob(
    request: FastifyRequest,
    reply: FastifyReply,
  ): Promise<void> {
    try {
      const body = request.body as CreateAssetJobRequest;
      const { jobType } = body;

      StructuredLogger.info("Creating asset job via API", { jobType });

      const job = await this.assetService.createAssetJob(jobType);
      reply.status(201).send({ job });

      StructuredLogger.info("Asset job created via API successfully", {
        jobId: job.id,
        jobType,
      });
    } catch (error) {
      StructuredLogger.error("Failed to create asset job via API", {
        error: (error as Error).message,
      });
      reply.status(500).send({ error: "Failed to create asset job" });
    }
  }

  private async getAssetJobById(
    request: FastifyRequest,
    reply: FastifyReply,
  ): Promise<void> {
    try {
      const params = request.params as { id: string };
      const job = await this.assetService.getAssetJobById(params.id);
      if (!job) {
        reply.status(404).send({ error: "Asset job not found" });
        return;
      }
      reply.send({ job });
    } catch (error) {
      reply.status(500).send({ error: "Failed to retrieve asset job" });
    }
  }

  private async getPendingJobs(
    request: FastifyRequest<{}>,
    reply: FastifyReply,
  ): Promise<void> {
    try {
      const jobs = await this.assetService.getPendingJobs();
      reply.send({ jobs });
    } catch (error) {
      reply.status(500).send({ error: "Failed to retrieve pending jobs" });
    }
  }

  private async updateAssetJob(
    request: FastifyRequest,
    reply: FastifyReply,
  ): Promise<void> {
    const params = request.params as { id: string };

    try {
      StructuredLogger.info("Updating asset job via API", { jobId: params.id });

      const body = request.body as Partial<any>;
      const job = await this.assetService.updateAssetJob(params.id, body);
      reply.send({ job });

      StructuredLogger.info("Asset job updated via API successfully", {
        jobId: job.id,
        status: job.status,
      });
    } catch (error) {
      StructuredLogger.error("Failed to update asset job via API", {
        error: (error as Error).message,
        jobId: params.id,
      });
      reply.status(500).send({ error: "Failed to update asset job" });
    }
  }

  private async deleteAssetJob(
    request: FastifyRequest,
    reply: FastifyReply,
  ): Promise<void> {
    try {
      const params = request.params as { id: string };
      const result = await this.assetService.deleteAssetJob(params.id);
      if (!result) {
        reply.status(404).send({ error: "Asset job not found" });
        return;
      }
      reply.send({ message: "Asset job deleted successfully" });
    } catch (error) {
      reply.status(500).send({ error: "Failed to delete asset job" });
    }
  }
}
