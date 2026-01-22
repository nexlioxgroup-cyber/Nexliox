import fastify from "fastify";
import { TemplateController } from "../../src/presentation/controllers/TemplateController";
import { TemplateServiceImpl } from "../../src/application/services/TemplateService";
import { generateTestToken, generateAdminToken } from "../test-utils";
import { MockTemplateRepository, resetMockData } from "../mocks/repository-mocks";

describe("TemplateController", () => {
  let app: ReturnType<typeof fastify>;
  let templateController: TemplateController;

  beforeAll(() => {
    app = fastify({ logger: false });

    // Initialize mock repository and service
    const mockTemplateRepository = new MockTemplateRepository();
    const templateService = new TemplateServiceImpl(mockTemplateRepository as any);
    templateController = new TemplateController(templateService);

    // Register routes
    templateController.registerRoutes(app);
  });

  beforeEach(() => {
    resetMockData();
  });

  afterAll(async () => {
    await app.close();
  });

  describe("POST /templates", () => {
    it("should create a new template", async () => {
      const response = await app.inject({
        method: "POST",
        url: "/templates",
        payload: {
          ownerId: "123e4567-e89b-12d3-a456-426614174000",
          metadata: { name: "Test Template", category: "design" },
        },
        headers: {
          authorization: `Bearer ${generateTestToken("123e4567-e89b-12d3-a456-426614174000")}`
        }
      });

      expect(response.statusCode).toBe(201);
      const payload = JSON.parse(response.payload);
      expect(payload.template).toBeDefined();
      expect(payload.template.id).toBeDefined();
      expect(payload.template.ownerId).toBe("123e4567-e89b-12d3-a456-426614174000");
      expect(payload.template.metadata).toEqual({
        name: "Test Template",
        category: "design",
      });
    }, 10000);
  });

  describe("GET /templates/:id", () => {
    it("should retrieve a template by ID", async () => {
      // First create a template
      const createResponse = await app.inject({
        method: "POST",
        url: "/templates",
        payload: {
          ownerId: "123e4567-e89b-12d3-a456-426614174001",
          metadata: { name: "Another Test Template", category: "layout" },
        },
        headers: {
          authorization: `Bearer ${generateTestToken("123e4567-e89b-12d3-a456-426614174001")}`
        }
      });

      const createdTemplate = JSON.parse(createResponse.payload).template;

      // Then retrieve it
      const response = await app.inject({
        method: "GET",
        url: `/templates/${createdTemplate.id}`,
        headers: {
          authorization: `Bearer ${generateTestToken("123e4567-e89b-12d3-a456-426614174001")}`
        }
      });

      expect(response.statusCode).toBe(200);
      const payload = JSON.parse(response.payload);
      expect(payload.template).toBeDefined();
      expect(payload.template.id).toBe(createdTemplate.id);
      expect(payload.template.ownerId).toBe("123e4567-e89b-12d3-a456-426614174001");
    }, 10000);

    it("should return 404 for non-existent template", async () => {
      const response = await app.inject({
        method: "GET",
        url: "/templates/123e4567-e89b-12d3-a456-426614174999",
        headers: {
          authorization: `Bearer ${generateTestToken("123e4567-e89b-12d3-a456-426614174001")}`
        }
      });

      expect(response.statusCode).toBe(404);
    }, 10000);
  });

  describe("GET /templates/user/:ownerId", () => {
    it("should retrieve all templates for an owner", async () => {
      const ownerId = "123e4567-e89b-12d3-a456-426614174002";

      // Create multiple templates for the same owner
      await app.inject({
        method: "POST",
        url: "/templates",
        payload: {
          ownerId,
          metadata: { name: "First Template", category: "design" },
        },
        headers: {
          authorization: `Bearer ${generateTestToken(ownerId)}`
        }
      });

      await app.inject({
        method: "POST",
        url: "/templates",
        payload: {
          ownerId,
          metadata: { name: "Second Template", category: "layout" },
        },
        headers: {
          authorization: `Bearer ${generateTestToken(ownerId)}`
        }
      });

      const response = await app.inject({
        method: "GET",
        url: `/templates/user/${ownerId}`,
        headers: {
          authorization: `Bearer ${generateTestToken(ownerId)}`
        }
      });

      expect(response.statusCode).toBe(200);
      const payload = JSON.parse(response.payload);
      expect(payload.templates).toBeDefined();
      expect(Array.isArray(payload.templates)).toBe(true);
      expect(payload.templates.length).toBeGreaterThanOrEqual(2);
      expect(
        payload.templates.every(
          (template: any) => template.ownerId === ownerId,
        ),
      ).toBe(true);
    }, 10000);
  });

  describe("GET /templates/public", () => {
    it("should retrieve all public templates", async () => {
      const ownerId = "123e4567-e89b-12d3-a456-426614174003";

      // Create a public template
      await app.inject({
        method: "POST",
        url: "/templates",
        payload: {
          ownerId,
          public: true,
          metadata: { name: "Public Template", category: "design" },
        },
        headers: {
          authorization: `Bearer ${generateTestToken(ownerId)}`
        }
      });

      // Create a private template
      await app.inject({
        method: "POST",
        url: "/templates",
        payload: {
          ownerId,
          public: false,
          metadata: { name: "Private Template", category: "layout" },
        },
        headers: {
          authorization: `Bearer ${generateTestToken(ownerId)}`
        }
      });

      const response = await app.inject({
        method: "GET",
        url: "/templates/public",
        headers: {
          authorization: `Bearer ${generateTestToken()}`
        }
      });

      expect(response.statusCode).toBe(200);
      const payload = JSON.parse(response.payload);
      expect(payload.templates).toBeDefined();
      expect(Array.isArray(payload.templates)).toBe(true);
      expect(
        payload.templates.some((template: any) => template.public === true),
      ).toBe(true);
    }, 10000);
  });

  describe("PUT /templates/:id", () => {
    it("should update a template", async () => {
      // First create a template
      const createResponse = await app.inject({
        method: "POST",
        url: "/templates",
        payload: {
          ownerId: "123e4567-e89b-12d3-a456-426614174004",
          metadata: { name: "Original Template", category: "design" },
        },
        headers: {
          authorization: `Bearer ${generateTestToken("123e4567-e89b-12d3-a456-426614174004")}`
        }
      });

      const createdTemplate = JSON.parse(createResponse.payload).template;

      // Then update it
      const response = await app.inject({
        method: "PUT",
        url: `/templates/${createdTemplate.id}`,
        payload: {
          public: true,
          metadata: { name: "Updated Template", category: "layout" },
        },
        headers: {
          authorization: `Bearer ${generateTestToken("123e4567-e89b-12d3-a456-426614174004")}`
        }
      });

      expect(response.statusCode).toBe(200);
      const payload = JSON.parse(response.payload);
      expect(payload.template).toBeDefined();
      expect(payload.template.id).toBe(createdTemplate.id);
      expect(payload.template.public).toBe(true);
      expect(payload.template.metadata).toEqual({
        name: "Updated Template",
        category: "layout",
      });
    }, 10000);
  });

  describe("DELETE /templates/:id", () => {
    it("should delete a template", async () => {
      // First create a template
      const createResponse = await app.inject({
        method: "POST",
        url: "/templates",
        payload: {
          ownerId: "123e4567-e89b-12d3-a456-426614174005",
          metadata: { name: "To be deleted", category: "design" },
        },
        headers: {
          authorization: `Bearer ${generateTestToken("123e4567-e89b-12d3-a456-426614174005")}`
        }
      });

      const createdTemplate = JSON.parse(createResponse.payload).template;

      // Then delete it
      const response = await app.inject({
        method: "DELETE",
        url: `/templates/${createdTemplate.id}`,
        headers: {
          authorization: `Bearer ${generateTestToken("123e4567-e89b-12d3-a456-426614174005")}`
        }
      });

      expect(response.statusCode).toBe(200);

      // Verify it's deleted
      const getResponse = await app.inject({
        method: "GET",
        url: `/templates/${createdTemplate.id}`,
        headers: {
          authorization: `Bearer ${generateTestToken("123e4567-e89b-12d3-a456-426614174005")}`
        }
      });

      expect(getResponse.statusCode).toBe(404);
    }, 10000);

    it("should return 404 when deleting a non-existent template", async () => {
      const response = await app.inject({
        method: "DELETE",
        url: "/templates/123e4567-e89b-12d3-a456-426614174999",
        headers: {
          authorization: `Bearer ${generateTestToken("123e4567-e89b-12d3-a456-426614174005")}`
        }
      });

      expect(response.statusCode).toBe(404);
    }, 10000);
  });
});