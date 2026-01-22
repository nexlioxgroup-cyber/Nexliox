import { Asset, AssetJob } from "../../domain/models/Draft";
import { AssetRepository } from "../../domain/repositories/AssetRepository";
import {
  assetCreationCounter,
  assetDeletionCounter,
  assetJobCreationCounter,
  assetJobCompletionCounter,
} from "../../infrastructure/telemetry/metrics";
import { StructuredLogger } from "../../infrastructure/logging/logger";
import {
  NotFoundError,
  InternalServerError,
} from "../../domain/errors/CustomError";

export interface AssetService {
  createAsset(
    storageRef: string,
    metadata?: Record<string, any>,
    licenseInfo?: Record<string, any>,
  ): Promise<Asset>;
  getAssetById(id: string): Promise<Asset | null>;
  updateAsset(
    id: string,
    updates: Partial<Omit<Asset, "id" | "createdAt">>,
  ): Promise<Asset>;
  deleteAsset(id: string): Promise<boolean>;

  createAssetJob(jobType: string): Promise<AssetJob>;
  getAssetJobById(id: string): Promise<AssetJob | null>;
  getPendingJobs(): Promise<AssetJob[]>;
  updateAssetJob(
    id: string,
    updates: Partial<Omit<AssetJob, "id" | "createdAt">>,
  ): Promise<AssetJob>;
  deleteAssetJob(id: string): Promise<boolean>;
}

export class AssetServiceImpl implements AssetService {
  constructor(private assetRepository: AssetRepository) {}

  async createAsset(
    storageRef: string,
    metadata?: Record<string, any>,
    licenseInfo?: Record<string, any>,
  ): Promise<Asset> {
    StructuredLogger.info("Creating asset", {
      storageRef,
      hasMetadata: !!metadata,
      hasLicenseInfo: !!licenseInfo,
    });

    const asset = await this.assetRepository.createAsset({
      storageRef,
      metadata,
      licenseInfo,
    });

    // Record metric
    assetCreationCounter.add(1);

    StructuredLogger.info("Asset created successfully", {
      assetId: asset.id,
      storageRef,
    });

    return asset;
  }

  async getAssetById(id: string): Promise<Asset | null> {
    try {
      return await this.assetRepository.findAssetById(id);
    } catch (error) {
      StructuredLogger.error("Failed to retrieve asset by ID", {
        error: (error as Error).message,
        assetId: id,
      });
      throw new InternalServerError("Failed to retrieve asset", {
        cause: error,
      });
    }
  }

  async updateAsset(
    id: string,
    updates: Partial<Omit<Asset, "id" | "createdAt">>,
  ): Promise<Asset> {
    try {
      return await this.assetRepository.updateAsset(id, updates);
    } catch (error: any) {
      if (error.message === "Asset not found") {
        throw new NotFoundError("Asset not found", { assetId: id });
      }
      StructuredLogger.error("Failed to update asset", {
        error: error.message,
        assetId: id,
      });
      throw new InternalServerError("Failed to update asset", { cause: error });
    }
  }

  async deleteAsset(id: string): Promise<boolean> {
    StructuredLogger.info("Deleting asset", { assetId: id });

    const result = await this.assetRepository.deleteAsset(id);

    // Record metric
    if (result) {
      assetDeletionCounter.add(1);
      StructuredLogger.info("Asset deleted successfully", { assetId: id });
    } else {
      StructuredLogger.warn("Asset not found for deletion", { assetId: id });
    }

    return result;
  }

  async createAssetJob(jobType: string): Promise<AssetJob> {
    StructuredLogger.info("Creating asset job", { jobType });

    const job = await this.assetRepository.createAssetJob({
      jobType,
      status: "pending",
    });

    // Record metric
    assetJobCreationCounter.add(1, { job_type: jobType });

    StructuredLogger.info("Asset job created successfully", {
      jobId: job.id,
      jobType,
    });

    return job;
  }

  async getAssetJobById(id: string): Promise<AssetJob | null> {
    try {
      return await this.assetRepository.findAssetJobById(id);
    } catch (error) {
      StructuredLogger.error("Failed to retrieve asset job by ID", {
        error: (error as Error).message,
        jobId: id,
      });
      throw new InternalServerError("Failed to retrieve asset job", {
        cause: error,
      });
    }
  }

  async getPendingJobs(): Promise<AssetJob[]> {
    try {
      return await this.assetRepository.findPendingJobs();
    } catch (error) {
      StructuredLogger.error("Failed to retrieve pending asset jobs", {
        error: (error as Error).message,
      });
      throw new InternalServerError("Failed to retrieve pending asset jobs", {
        cause: error,
      });
    }
  }

  async updateAssetJob(
    id: string,
    updates: Partial<Omit<AssetJob, "id" | "createdAt">>,
  ): Promise<AssetJob> {
    StructuredLogger.info("Updating asset job", { jobId: id, updates });

    try {
      const job = await this.assetRepository.updateAssetJob(id, updates);

      // Record metric for job completion
      if (updates.status === "completed") {
        assetJobCompletionCounter.add(1, { job_type: job.jobType });
        StructuredLogger.info("Asset job completed", {
          jobId: id,
          jobType: job.jobType,
        });
      }

      return job;
    } catch (error: any) {
      if (error.message === "Asset job not found") {
        throw new NotFoundError("Asset job not found", { jobId: id });
      }
      StructuredLogger.error("Failed to update asset job", {
        error: error.message,
        jobId: id,
      });
      throw new InternalServerError("Failed to update asset job", {
        cause: error,
      });
    }
  }

  async deleteAssetJob(id: string): Promise<boolean> {
    try {
      return await this.assetRepository.deleteAssetJob(id);
    } catch (error) {
      StructuredLogger.error("Failed to delete asset job", {
        error: (error as Error).message,
        jobId: id,
      });
      throw new InternalServerError("Failed to delete asset job", {
        cause: error,
      });
    }
  }
}
