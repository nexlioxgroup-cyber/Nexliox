import fastify from "fastify";
import { DraftController } from "../../src/presentation/controllers/DraftController";
import { DraftServiceImpl } from "../../src/application/services/DraftService";
import { generateTestToken } from "../test-utils";
import { MockDraftRepository, resetMockData } from "../mocks/repository-mocks";

describe("DraftController", () => {
  let app: ReturnType<typeof fastify>;
  let draftController: DraftController;

  beforeAll(() => {
    app = fastify({ logger: false });

    // Initialize mock repository and service
    const mockDraftRepository = new MockDraftRepository();
    const draftService = new DraftServiceImpl(mockDraftRepository as any);
    draftController = new DraftController(draftService);

    // Register routes
    draftController.registerRoutes(app);
  });

  beforeEach(() => {
    resetMockData();
  });

  afterAll(async () => {
    await app.close();
  });

  describe("POST /drafts", () => {
    it("should create a new draft", async () => {
      const response = await app.inject({
        method: "POST",
        url: "/drafts",
        payload: {
          userId: "123e4567-e89b-12d3-a456-426614174000",
          spec: { content: "Test draft content" },
        },
        headers: {
          authorization: `Bearer ${generateTestToken("123e4567-e89b-12d3-a456-426614174000")}`
        }
      });

      expect(response.statusCode).toBe(201);
      const payload = JSON.parse(response.payload);
      expect(payload.draft).toBeDefined();
      expect(payload.draft.id).toBeDefined();
      expect(payload.draft.userId).toBe("123e4567-e89b-12d3-a456-426614174000");
      expect(payload.draft.spec).toEqual({ content: "Test draft content" });
    }, 10000);
  });

  describe("GET /drafts/:id", () => {
    it("should retrieve a draft by ID", async () => {
      // First create a draft
      const createResponse = await app.inject({
        method: "POST",
        url: "/drafts",
        payload: {
          userId: "123e4567-e89b-12d3-a456-426614174001",
          spec: { content: "Another test draft" },
        },
        headers: {
          authorization: `Bearer ${generateTestToken("123e4567-e89b-12d3-a456-426614174001")}`
        }
      });

      const createdDraft = JSON.parse(createResponse.payload).draft;

      // Then retrieve it
      const response = await app.inject({
        method: "GET",
        url: `/drafts/${createdDraft.id}`,
        headers: {
          authorization: `Bearer ${generateTestToken("123e4567-e89b-12d3-a456-426614174001")}`
        }
      });

      expect(response.statusCode).toBe(200);
      const payload = JSON.parse(response.payload);
      expect(payload.draft).toBeDefined();
      expect(payload.draft.id).toBe(createdDraft.id);
      expect(payload.draft.userId).toBe("123e4567-e89b-12d3-a456-426614174001");
    }, 10000);

    it("should return 404 for non-existent draft", async () => {
      const response = await app.inject({
        method: "GET",
        url: "/drafts/123e4567-e89b-12d3-a456-426614174999",
        headers: {
          authorization: `Bearer ${generateTestToken("123e4567-e89b-12d3-a456-426614174001")}`
        }
      });

      expect(response.statusCode).toBe(404);
    }, 10000);
  });

  describe("GET /drafts/user/:userId", () => {
    it("should retrieve all drafts for a user", async () => {
      const userId = "123e4567-e89b-12d3-a456-426614174002";

      // Create multiple drafts for the same user
      await app.inject({
        method: "POST",
        url: "/drafts",
        payload: {
          userId,
          spec: { content: "First draft" },
        },
        headers: {
          authorization: `Bearer ${generateTestToken(userId)}`
        }
      });

      await app.inject({
        method: "POST",
        url: "/drafts",
        payload: {
          userId,
          spec: { content: "Second draft" },
        },
        headers: {
          authorization: `Bearer ${generateTestToken(userId)}`
        }
      });

      const response = await app.inject({
        method: "GET",
        url: `/drafts/user/${userId}`,
        headers: {
          authorization: `Bearer ${generateTestToken(userId)}`
        }
      });

      expect(response.statusCode).toBe(200);
      const payload = JSON.parse(response.payload);
      expect(payload.drafts).toBeDefined();
      expect(Array.isArray(payload.drafts)).toBe(true);
      expect(payload.drafts.length).toBeGreaterThanOrEqual(2);
      expect(
        payload.drafts.every((draft: any) => draft.userId === userId),
      ).toBe(true);
    }, 10000);
  });

  describe("PUT /drafts/:id", () => {
    it("should update a draft", async () => {
      // First create a draft
      const createResponse = await app.inject({
        method: "POST",
        url: "/drafts",
        payload: {
          userId: "123e4567-e89b-12d3-a456-426614174003",
          spec: { content: "Original content" },
        },
        headers: {
          authorization: `Bearer ${generateTestToken("123e4567-e89b-12d3-a456-426614174003")}`
        }
      });

      const createdDraft = JSON.parse(createResponse.payload).draft;

      // Then update it
      const response = await app.inject({
        method: "PUT",
        url: `/drafts/${createdDraft.id}`,
        payload: {
          spec: { content: "Updated content" },
          version: 2,
        },
        headers: {
          authorization: `Bearer ${generateTestToken("123e4567-e89b-12d3-a456-426614174003")}`
        }
      });

      expect(response.statusCode).toBe(200);
      const payload = JSON.parse(response.payload);
      expect(payload.draft).toBeDefined();
      expect(payload.draft.id).toBe(createdDraft.id);
      expect(payload.draft.spec).toEqual({ content: "Updated content" });
      expect(payload.draft.version).toBe(2);
    }, 10000);
  });

  describe("DELETE /drafts/:id", () => {
    it("should delete a draft", async () => {
      // First create a draft
      const createResponse = await app.inject({
        method: "POST",
        url: "/drafts",
        payload: {
          userId: "123e4567-e89b-12d3-a456-426614174004",
          spec: { content: "To be deleted" },
        },
        headers: {
          authorization: `Bearer ${generateTestToken("123e4567-e89b-12d3-a456-426614174004")}`
        }
      });

      const createdDraft = JSON.parse(createResponse.payload).draft;

      // Then delete it
      const response = await app.inject({
        method: "DELETE",
        url: `/drafts/${createdDraft.id}`,
        headers: {
          authorization: `Bearer ${generateTestToken("123e4567-e89b-12d3-a456-426614174004")}`
        }
      });

      expect(response.statusCode).toBe(200);

      // Verify it's deleted
      const getResponse = await app.inject({
        method: "GET",
        url: `/drafts/${createdDraft.id}`,
        headers: {
          authorization: `Bearer ${generateTestToken("123e4567-e89b-12d3-a456-426614174004")}`
        }
      });

      expect(getResponse.statusCode).toBe(404);
    }, 10000);

    it("should return 404 when deleting a non-existent draft", async () => {
      const response = await app.inject({
        method: "DELETE",
        url: "/drafts/123e4567-e89b-12d3-a456-426614174999",
        headers: {
          authorization: `Bearer ${generateTestToken("123e4567-e89b-12d3-a456-426614174004")}`
        }
      });

      expect(response.statusCode).toBe(404);
    }, 10000);
  });
});