import { describe, it, expect, beforeAll, afterAll } from "@jest/globals";
import fastify from "fastify";
import { DraftController } from "../../src/presentation/controllers/DraftController";
import { TemplateController } from "../../src/presentation/controllers/TemplateController";
import { AssetController } from "../../src/presentation/controllers/AssetController";
import { DraftServiceImpl } from "../../src/application/services/DraftService";
import { TemplateServiceImpl } from "../../src/application/services/TemplateService";
import { AssetServiceImpl } from "../../src/application/services/AssetService";
import { DraftRepositoryImpl } from "../../src/infrastructure/repositories/DraftRepositoryImpl";
import { TemplateRepositoryImpl } from "../../src/infrastructure/repositories/TemplateRepositoryImpl";
import { AssetRepositoryImpl } from "../../src/infrastructure/repositories/AssetRepositoryImpl";
import * as jwt from "jsonwebtoken";
import { validateEnv } from "../../src/config/env-schema";
import { v4 as uuidv4 } from "uuid";
import * as fs from "fs";
import * as path from "path";

describe("Content Creation Service Structure Verification", () => {
  it("should verify all required files exist", () => {
    // This test verifies that all required files exist
    // without importing them or requiring a database connection

    const requiredFiles = [
      // Application services
      "src/application/services/DraftService.ts",
      "src/application/services/TemplateService.ts",
      "src/application/services/AssetService.ts",

      // Infrastructure repositories
      "src/infrastructure/repositories/DraftRepositoryImpl.ts",
      "src/infrastructure/repositories/TemplateRepositoryImpl.ts",
      "src/infrastructure/repositories/AssetRepositoryImpl.ts",

      // Presentation controllers
      "src/presentation/controllers/DraftController.ts",
      "src/presentation/controllers/TemplateController.ts",
      "src/presentation/controllers/AssetController.ts",

      // Domain models
      "src/domain/models/Draft.ts",

      // Domain repositories
      "src/domain/repositories/DraftRepository.ts",
      "src/domain/repositories/TemplateRepository.ts",
      "src/domain/repositories/AssetRepository.ts",

      // Configuration
      "src/config/env-schema.ts",

      // Validation
      "src/infrastructure/validation/schemas.ts",

      // API specification
      "api/openapi.yaml",

      // Database migrations
      "migrations/V1__init.sql",
    ];

    for (const file of requiredFiles) {
      const fullPath = path.join(__dirname, "..", "..", file);
      expect(fs.existsSync(fullPath)).toBe(true);
    }

    expect(true).toBe(true);
  });
});

describe("Full Content Creation Workflow E2E Test", () => {
  let app: ReturnType<typeof fastify>;
  let authToken: string;
  let userId: string;

  beforeAll(() => {
    // Generate UUIDs
    userId = uuidv4();

    // Generate a test JWT token
    const env = validateEnv();
    authToken = jwt.sign(
      { userId: userId, role: "user" },
      env.NEXLIOX_CONTENT_CREATION_JWT_SECRET,
      { expiresIn: "1h" },
    );

    app = fastify({ logger: false });

    // Initialize repositories
    const draftRepository = new DraftRepositoryImpl();
    const templateRepository = new TemplateRepositoryImpl();
    const assetRepository = new AssetRepositoryImpl();

    // Initialize services
    const draftService = new DraftServiceImpl(draftRepository);
    const templateService = new TemplateServiceImpl(templateRepository);
    const assetService = new AssetServiceImpl(assetRepository);

    // Initialize controllers
    const draftController = new DraftController(draftService);
    const templateController = new TemplateController(templateService);
    const assetController = new AssetController(assetService);

    // Register routes
    draftController.registerRoutes(app);
    templateController.registerRoutes(app);
    assetController.registerRoutes(app);

    // Add a simple health check for testing
    app.get("/health", async () => {
      return { status: "ok" };
    });
  });

  afterAll(async () => {
    await app.close();
  });

  it("should execute complete content creation workflow", async () => {
    // 1. Create a draft
    const draftResponse = await app.inject({
      method: "POST",
      url: "/drafts",
      headers: {
        authorization: `Bearer ${authToken}`,
      },
      payload: {
        userId: userId,
        spec: {
          title: "My Content",
          body: "This is my content draft",
        },
      },
    });

    expect(draftResponse.statusCode).toBe(201);
    const draftPayload = JSON.parse(draftResponse.payload);
    expect(draftPayload.draft.id).toBeDefined();
    expect(draftPayload.draft.userId).toBe(userId);

    const draftId = draftPayload.draft.id;

    // 2. Create a template
    const templateResponse = await app.inject({
      method: "POST",
      url: "/templates",
      headers: {
        authorization: `Bearer ${authToken}`,
      },
      payload: {
        ownerId: userId,
        metadata: {
          name: "Blog Post Template",
          sections: ["header", "body", "footer"],
        },
      },
    });

    expect(templateResponse.statusCode).toBe(201);
    const templatePayload = JSON.parse(templateResponse.payload);
    expect(templatePayload.template.id).toBeDefined();
    expect(templatePayload.template.ownerId).toBe(userId);

    const templateId = templatePayload.template.id;

    // 3. Create an asset
    const assetResponse = await app.inject({
      method: "POST",
      url: "/assets",
      headers: {
        authorization: `Bearer ${authToken}`,
      },
      payload: {
        storageRef: "s3://bucket/image.jpg",
        metadata: {
          type: "image",
          format: "jpg",
        },
        licenseInfo: {
          type: "creative-commons",
          attribution: "Photo by John Doe",
        },
      },
    });

    expect(assetResponse.statusCode).toBe(201);
    const assetPayload = JSON.parse(assetResponse.payload);
    expect(assetPayload.asset.id).toBeDefined();
    expect(assetPayload.asset.storageRef).toBe("s3://bucket/image.jpg");

    const assetId = assetPayload.asset.id;

    // 4. Create an asset job
    const jobResponse = await app.inject({
      method: "POST",
      url: "/asset-jobs",
      headers: {
        authorization: `Bearer ${authToken}`,
      },
      payload: {
        jobType: "image-processing",
      },
    });

    expect(jobResponse.statusCode).toBe(201);
    const jobPayload = JSON.parse(jobResponse.payload);
    expect(jobPayload.job.id).toBeDefined();
    expect(jobPayload.job.jobType).toBe("image-processing");
    expect(jobPayload.job.status).toBe("pending");

    const jobId = jobPayload.job.id;

    // 5. Update the asset job to completed
    const updateJobResponse = await app.inject({
      method: "PUT",
      url: `/asset-jobs/${jobId}`,
      headers: {
        authorization: `Bearer ${authToken}`,
      },
      payload: {
        status: "completed",
        workerId: "worker_456",
      },
    });

    expect(updateJobResponse.statusCode).toBe(200);
    const updatedJobPayload = JSON.parse(updateJobResponse.payload);
    expect(updatedJobPayload.job.status).toBe("completed");
    expect(updatedJobPayload.job.workerId).toBe("worker_456");

    // 6. Verify we can retrieve all created entities
    const getDraftResponse = await app.inject({
      method: "GET",
      url: `/drafts/${draftId}`,
      headers: {
        authorization: `Bearer ${authToken}`,
      },
    });
    expect(getDraftResponse.statusCode).toBe(200);

    const getTemplateResponse = await app.inject({
      method: "GET",
      url: `/templates/${templateId}`,
      headers: {
        authorization: `Bearer ${authToken}`,
      },
    });
    expect(getTemplateResponse.statusCode).toBe(200);

    const getAssetResponse = await app.inject({
      method: "GET",
      url: `/assets/${assetId}`,
      headers: {
        authorization: `Bearer ${authToken}`,
      },
    });
    expect(getAssetResponse.statusCode).toBe(200);

    const getJobResponse = await app.inject({
      method: "GET",
      url: `/asset-jobs/${jobId}`,
      headers: {
        authorization: `Bearer ${authToken}`,
      },
    });
    expect(getJobResponse.statusCode).toBe(200);

    // 7. Health check
    const healthResponse = await app.inject({
      method: "GET",
      url: "/health",
    });
    expect(healthResponse.statusCode).toBe(200);
    const healthPayload = JSON.parse(healthResponse.payload);
    expect(healthPayload.status).toBe("ok");

    // All steps completed successfully
    expect(true).toBe(true);
  });
});
