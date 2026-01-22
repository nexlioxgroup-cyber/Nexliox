import { AssetServiceImpl } from "../../src/application/services/AssetService";
import { MockAssetRepository } from "../mocks/repository-mocks";

describe("AssetService", () => {
  let assetService: AssetServiceImpl;
  let mockAssetRepository: MockAssetRepository;

  beforeEach(() => {
    // Create a mock repository
    mockAssetRepository = new MockAssetRepository();
    assetService = new AssetServiceImpl(mockAssetRepository as any);
  });

  describe("createAsset", () => {
    it("should create a new asset", async () => {
      const storageRef = "s3://bucket/key";
      const metadata = { type: "image" };
      const licenseInfo = { license: "MIT" };

      const asset = await assetService.createAsset(
        storageRef,
        metadata,
        licenseInfo,
      );

      expect(asset.storageRef).toBe(storageRef);
      expect(asset.metadata).toEqual(metadata);
      expect(asset.licenseInfo).toEqual(licenseInfo);
      expect(asset.id).toBeDefined();
      expect(asset.createdAt).toBeDefined();
    });
  });

  describe("getAssetById", () => {
    it("should return null for non-existent asset", async () => {
      const asset = await assetService.getAssetById("non-existent-id");
      expect(asset).toBeNull();
    });

    it("should return asset when it exists", async () => {
      const storageRef = "s3://bucket/key";
      const metadata = { type: "image" };
      const licenseInfo = { license: "MIT" };
      
      // First create an asset
      const createdAsset = await assetService.createAsset(
        storageRef,
        metadata,
        licenseInfo,
      );
      
      // Then retrieve it
      const asset = await assetService.getAssetById(createdAsset.id);
      expect(asset).toEqual(createdAsset);
    });
  });

  describe("createAssetJob", () => {
    it("should create a new asset job", async () => {
      const jobType = "thumbnail_generation";
      const assetId = "asset-123";

      const job = await assetService.createAssetJob(jobType, assetId);

      expect(job.type).toBe(jobType);
      expect(job.assetId).toBe(assetId);
      expect(job.status).toBe("pending");
      expect(job.id).toBeDefined();
      expect(job.createdAt).toBeDefined();
    });
  });

  describe("getAssetJobById", () => {
    it("should return null for non-existent asset job", async () => {
      const job = await assetService.getAssetJobById("non-existent-id");
      expect(job).toBeNull();
    });

    it("should return asset job when it exists", async () => {
      const jobType = "thumbnail_generation";
      const assetId = "asset-456";
      
      // First create a job
      const createdJob = await assetService.createAssetJob(jobType, assetId);
      
      // Then retrieve it
      const job = await assetService.getAssetJobById(createdJob.id);
      expect(job).toEqual(createdJob);
    });
  });

  describe("getPendingJobs", () => {
    it("should return pending jobs when they exist", async () => {
      const jobType1 = "thumbnail_generation";
      const jobType2 = "image_optimization";
      const assetId = "asset-789";
      
      // Create pending jobs
      await assetService.createAssetJob(jobType1, assetId);
      await assetService.createAssetJob(jobType2, assetId);

      const jobs = await assetService.getPendingJobs();
      expect(jobs.length).toBeGreaterThanOrEqual(2);
      expect(jobs.every(job => job.status === "pending")).toBe(true);
    });
  });
});