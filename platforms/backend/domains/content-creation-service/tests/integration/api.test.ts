import fastify, { FastifyInstance } from "fastify";
import { DraftController } from "../../src/presentation/controllers/DraftController";
import { TemplateController } from "../../src/presentation/controllers/TemplateController";
import { AssetController } from "../../src/presentation/controllers/AssetController";
import { DraftServiceImpl } from "../../src/application/services/DraftService";
import { TemplateServiceImpl } from "../../src/application/services/TemplateService";
import { AssetServiceImpl } from "../../src/application/services/AssetService";
import { generateTestToken } from "../test-utils";
import { MockDraftRepository, MockTemplateRepository, MockAssetRepository, resetMockData } from "../mocks/repository-mocks";

describe("API Integration Tests", () => {
  let app: FastifyInstance;

  beforeAll(async () => {
    app = fastify();

    // Initialize mock repositories
    const mockDraftRepository = new MockDraftRepository();
    const mockTemplateRepository = new MockTemplateRepository();
    const mockAssetRepository = new MockAssetRepository();

    // Initialize services
    const draftService = new DraftServiceImpl(mockDraftRepository as any);
    const templateService = new TemplateServiceImpl(mockTemplateRepository as any);
    const assetService = new AssetServiceImpl(mockAssetRepository as any);

    // Initialize controllers
    const draftController = new DraftController(draftService);
    const templateController = new TemplateController(templateService);
    const assetController = new AssetController(assetService);

    // Register routes
    app.get("/health", async () => {
      return { status: "ok", service: "content-creation-service" };
    });

    // Register controller routes
    draftController.registerRoutes(app);
    templateController.registerRoutes(app);
    assetController.registerRoutes(app);

    await app.ready();
  });

  beforeEach(() => {
    resetMockData();
  });

  afterAll(async () => {
    await app.close();
  });

  describe("Health Check", () => {
    it("should return health status", async () => {
      const response = await app.inject({
        method: "GET",
        url: "/health",
      });

      expect(response.statusCode).toBe(200);
      expect(response.json()).toEqual({
        status: "ok",
        service: "content-creation-service",
      });
    }, 10000);
  });

  describe("Draft API", () => {
    it("should create a new draft", async () => {
      const draftData = {
        userId: "123e4567-e89b-12d3-a456-426614174000",
        spec: { content: "Test content" },
      };

      // Debug: Log the request
      console.log("Sending draft creation request:", draftData);

      const response = await app.inject({
        method: "POST",
        url: "/drafts",
        payload: draftData,
        headers: {
          authorization: `Bearer ${generateTestToken("123e4567-e89b-12d3-a456-426614174000")}`
        }
      });

      // Debug: Log the response
      console.log("Received response:", response.statusCode, response.payload);

      expect(response.statusCode).toBe(201);
      expect(response.json()).toHaveProperty("draft");
      expect(response.json().draft.userId).toBe(draftData.userId);
    }, 10000);
  });

  describe("Template API", () => {
    it("should create a new template", async () => {
      const templateData = {
        ownerId: "123e4567-e89b-12d3-a456-426614174001",
        metadata: { name: "Test Template" },
      };

      const response = await app.inject({
        method: "POST",
        url: "/templates",
        payload: templateData,
        headers: {
          authorization: `Bearer ${generateTestToken("123e4567-e89b-12d3-a456-426614174001")}`
        }
      });

      expect(response.statusCode).toBe(201);
      expect(response.json()).toHaveProperty("template");
      expect(response.json().template.ownerId).toBe(templateData.ownerId);
    }, 10000);
  });

  describe("Asset API", () => {
    it("should create a new asset", async () => {
      const assetData = {
        storageRef: "s3://bucket/key",
        metadata: { type: "image" },
        licenseInfo: { license: "MIT" },
      };

      const response = await app.inject({
        method: "POST",
        url: "/assets",
        payload: assetData,
        headers: {
          authorization: `Bearer ${generateTestToken()}`
        }
      });

      expect(response.statusCode).toBe(201);
      expect(response.json()).toHaveProperty("asset");
      expect(response.json().asset.storageRef).toBe(assetData.storageRef);
    }, 10000);
  });
});