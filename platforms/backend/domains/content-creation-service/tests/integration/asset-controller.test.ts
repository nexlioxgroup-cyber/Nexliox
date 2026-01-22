import fastify from "fastify";
import { AssetController } from "../../src/presentation/controllers/AssetController";
import { AssetServiceImpl } from "../../src/application/services/AssetService";
import { generateTestToken } from "../test-utils";
import { MockAssetRepository, resetMockData } from "../mocks/repository-mocks";

describe("AssetController", () => {
  let app: ReturnType<typeof fastify>;
  let assetController: AssetController;

  beforeAll(() => {
    app = fastify({ logger: false });

    // Initialize mock repository and service
    const mockAssetRepository = new MockAssetRepository();
    const assetService = new AssetServiceImpl(mockAssetRepository as any);
    assetController = new AssetController(assetService);

    // Register routes
    assetController.registerRoutes(app);
  });

  beforeEach(() => {
    resetMockData();
  });

  afterAll(async () => {
    await app.close();
  });

  describe("POST /assets", () => {
    it("should create a new asset", async () => {
      const response = await app.inject({
        method: "POST",
        url: "/assets",
        payload: {
          storageRef: "s3://bucket/path/to/asset.jpg",
          metadata: { width: 1920, height: 1080, format: "jpg" },
          licenseInfo: { type: "creative-commons", attribution: "John Doe" },
        },
        headers: {
          authorization: `Bearer ${generateTestToken()}`
        }
      });

      expect(response.statusCode).toBe(201);
      const payload = JSON.parse(response.payload);
      expect(payload.asset).toBeDefined();
      expect(payload.asset.id).toBeDefined();
      expect(payload.asset.storageRef).toBe("s3://bucket/path/to/asset.jpg");
      expect(payload.asset.metadata).toEqual({
        width: 1920,
        height: 1080,
        format: "jpg",
      });
      expect(payload.asset.licenseInfo).toEqual({
        type: "creative-commons",
        attribution: "John Doe",
      });
    }, 10000);
  });

  describe("GET /assets/:id", () => {
    it("should retrieve an asset by ID", async () => {
      // First create an asset
      const createResponse = await app.inject({
        method: "POST",
        url: "/assets",
        payload: {
          storageRef: "s3://bucket/path/to/another-asset.png",
          metadata: { width: 1280, height: 720, format: "png" },
          licenseInfo: { type: "royalty-free", source: "StockPhoto Co." },
        },
        headers: {
          authorization: `Bearer ${generateTestToken()}`
        }
      });

      const createdAsset = JSON.parse(createResponse.payload).asset;

      // Then retrieve it
      const response = await app.inject({
        method: "GET",
        url: `/assets/${createdAsset.id}`,
        headers: {
          authorization: `Bearer ${generateTestToken()}`
        }
      });

      expect(response.statusCode).toBe(200);
      const payload = JSON.parse(response.payload);
      expect(payload.asset).toBeDefined();
      expect(payload.asset.id).toBe(createdAsset.id);
      expect(payload.asset.storageRef).toBe(
        "s3://bucket/path/to/another-asset.png",
      );
    }, 10000);

    it("should return 404 for non-existent asset", async () => {
      const response = await app.inject({
        method: "GET",
        url: "/assets/123e4567-e89b-12d3-a456-426614174999",
        headers: {
          authorization: `Bearer ${generateTestToken()}`
        }
      });

      expect(response.statusCode).toBe(404);
    }, 10000);
  });

  describe("PUT /assets/:id", () => {
    it("should update an asset", async () => {
      // First create an asset
      const createResponse = await app.inject({
        method: "POST",
        url: "/assets",
        payload: {
          storageRef: "s3://bucket/path/to/original-asset.gif",
          metadata: { width: 800, height: 600, format: "gif" },
          licenseInfo: { type: "custom", terms: "Internal use only" },
        },
        headers: {
          authorization: `Bearer ${generateTestToken()}`
        }
      });

      const createdAsset = JSON.parse(createResponse.payload).asset;

      // Then update it
      const response = await app.inject({
        method: "PUT",
        url: `/assets/${createdAsset.id}`,
        payload: {
          metadata: { width: 1024, height: 768, format: "gif", duration: 10 },
          licenseInfo: {
            type: "custom",
            terms: "Internal use only",
            expiration: "2025-12-31",
          },
        },
        headers: {
          authorization: `Bearer ${generateTestToken()}`
        }
      });

      expect(response.statusCode).toBe(200);
      const payload = JSON.parse(response.payload);
      expect(payload.asset).toBeDefined();
      expect(payload.asset.id).toBe(createdAsset.id);
      expect(payload.asset.storageRef).toBe(createdAsset.storageRef);
      expect(payload.asset.metadata).toEqual({
        width: 1024,
        height: 768,
        format: "gif",
        duration: 10,
      });
    }, 10000);
  });

  describe("DELETE /assets/:id", () => {
    it("should delete an asset", async () => {
      // First create an asset
      const createResponse = await app.inject({
        method: "POST",
        url: "/assets",
        payload: {
          storageRef: "s3://bucket/path/to/deleted-asset.webp",
          metadata: { width: 512, height: 512, format: "webp" },
          licenseInfo: { type: "public-domain" },
        },
        headers: {
          authorization: `Bearer ${generateTestToken()}`
        }
      });

      const createdAsset = JSON.parse(createResponse.payload).asset;

      // Then delete it
      const response = await app.inject({
        method: "DELETE",
        url: `/assets/${createdAsset.id}`,
        headers: {
          authorization: `Bearer ${generateTestToken()}`
        }
      });

      expect(response.statusCode).toBe(200);

      // Verify it's deleted
      const getResponse = await app.inject({
        method: "GET",
        url: `/assets/${createdAsset.id}`,
        headers: {
          authorization: `Bearer ${generateTestToken()}`
        }
      });

      expect(getResponse.statusCode).toBe(404);
    }, 10000);

    it("should return 404 when deleting a non-existent asset", async () => {
      const response = await app.inject({
        method: "DELETE",
        url: "/assets/123e4567-e89b-12d3-a456-426614174999",
        headers: {
          authorization: `Bearer ${generateTestToken()}`
        }
      });

      expect(response.statusCode).toBe(404);
    }, 10000);
  });

  describe("POST /asset-jobs", () => {
    it("should create a new asset job", async () => {
      const response = await app.inject({
        method: "POST",
        url: "/asset-jobs",
        payload: {
          jobType: "image-processing",
        },
        headers: {
          authorization: `Bearer ${generateTestToken()}`
        }
      });

      expect(response.statusCode).toBe(201);
      const payload = JSON.parse(response.payload);
      expect(payload.job).toBeDefined();
      expect(payload.job.id).toBeDefined();
      expect(payload.job.jobType).toBe("image-processing");
      expect(payload.job.status).toBe("pending");
    }, 10000);
  });

  describe("GET /asset-jobs/:id", () => {
    it("should retrieve an asset job by ID", async () => {
      // First create an asset job
      const createResponse = await app.inject({
        method: "POST",
        url: "/asset-jobs",
        payload: {
          jobType: "video-transcoding",
        },
        headers: {
          authorization: `Bearer ${generateTestToken()}`
        }
      });

      const createdJob = JSON.parse(createResponse.payload).job;

      // Then retrieve it
      const response = await app.inject({
        method: "GET",
        url: `/asset-jobs/${createdJob.id}`,
        headers: {
          authorization: `Bearer ${generateTestToken()}`
        }
      });

      expect(response.statusCode).toBe(200);
      const payload = JSON.parse(response.payload);
      expect(payload.job).toBeDefined();
      expect(payload.job.id).toBe(createdJob.id);
      expect(payload.job.jobType).toBe("video-transcoding");
    }, 10000);

    it("should return 404 for non-existent asset job", async () => {
      const response = await app.inject({
        method: "GET",
        url: "/asset-jobs/123e4567-e89b-12d3-a456-426614174999",
        headers: {
          authorization: `Bearer ${generateTestToken()}`
        }
      });

      expect(response.statusCode).toBe(404);
    }, 10000);
  });

  describe("GET /asset-jobs/pending", () => {
    it("should retrieve all pending asset jobs", async () => {
      // Create a pending job
      await app.inject({
        method: "POST",
        url: "/asset-jobs",
        payload: {
          jobType: "image-resizing",
        },
        headers: {
          authorization: `Bearer ${generateTestToken()}`
        }
      });

      const response = await app.inject({
        method: "GET",
        url: "/asset-jobs/pending",
        headers: {
          authorization: `Bearer ${generateTestToken()}`
        }
      });

      expect(response.statusCode).toBe(200);
      const payload = JSON.parse(response.payload);
      expect(payload.jobs).toBeDefined();
      expect(Array.isArray(payload.jobs)).toBe(true);
      expect(payload.jobs.some((job: any) => job.status === "pending")).toBe(
        true,
      );
    }, 10000);
  });

  describe("PUT /asset-jobs/:id", () => {
    it("should update an asset job", async () => {
      // First create an asset job
      const createResponse = await app.inject({
        method: "POST",
        url: "/asset-jobs",
        payload: {
          jobType: "audio-normalization",
        },
        headers: {
          authorization: `Bearer ${generateTestToken()}`
        }
      });

      const createdJob = JSON.parse(createResponse.payload).job;

      // Then update it
      const response = await app.inject({
        method: "PUT",
        url: `/asset-jobs/${createdJob.id}`,
        payload: {
          status: "processing",
          workerId: "worker-123",
        },
        headers: {
          authorization: `Bearer ${generateTestToken()}`
        }
      });

      expect(response.statusCode).toBe(200);
      const payload = JSON.parse(response.payload);
      expect(payload.job).toBeDefined();
      expect(payload.job.id).toBe(createdJob.id);
      expect(payload.job.jobType).toBe(createdJob.jobType);
      expect(payload.job.status).toBe("processing");
      expect(payload.job.workerId).toBe("worker-123");
    }, 10000);
  });

  describe("DELETE /asset-jobs/:id", () => {
    it("should delete an asset job", async () => {
      // First create an asset job
      const createResponse = await app.inject({
        method: "POST",
        url: "/asset-jobs",
        payload: {
          jobType: "document-conversion",
        },
        headers: {
          authorization: `Bearer ${generateTestToken()}`
        }
      });

      const createdJob = JSON.parse(createResponse.payload).job;

      // Then delete it
      const response = await app.inject({
        method: "DELETE",
        url: `/asset-jobs/${createdJob.id}`,
        headers: {
          authorization: `Bearer ${generateTestToken()}`
        }
      });

      expect(response.statusCode).toBe(200);

      // Verify it's deleted
      const getResponse = await app.inject({
        method: "GET",
        url: `/asset-jobs/${createdJob.id}`,
        headers: {
          authorization: `Bearer ${generateTestToken()}`
        }
      });

      expect(getResponse.statusCode).toBe(404);
    }, 10000);

    it("should return 404 when deleting a non-existent asset job", async () => {
      const response = await app.inject({
        method: "DELETE",
        url: "/asset-jobs/123e4567-e89b-12d3-a456-426614174999",
        headers: {
          authorization: `Bearer ${generateTestToken()}`
        }
      });

      expect(response.statusCode).toBe(404);
    }, 10000);
  });
});