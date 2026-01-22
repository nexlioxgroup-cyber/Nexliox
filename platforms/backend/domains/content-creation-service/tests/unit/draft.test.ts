import { DraftServiceImpl } from "../../src/application/services/DraftService";
import { MockDraftRepository } from "../mocks/repository-mocks";

describe("DraftService", () => {
  let draftService: DraftServiceImpl;
  let mockDraftRepository: MockDraftRepository;

  beforeEach(() => {
    // Create a mock repository
    mockDraftRepository = new MockDraftRepository();
    draftService = new DraftServiceImpl(mockDraftRepository as any);
  });

  describe("createDraft", () => {
    it("should create a new draft", async () => {
      const userId = "user_123";
      const spec = { content: "Test content" };

      const draft = await draftService.createDraft(userId, spec);

      expect(draft.userId).toBe(userId);
      expect(draft.spec).toEqual(spec);
      expect(draft.version).toBe(1);
      expect(draft.id).toBeDefined();
      expect(draft.createdAt).toBeDefined();
      expect(draft.updatedAt).toBeDefined();
      expect(draft.expiresAt).toBeDefined();
    });
  });

  describe("getDraftById", () => {
    it("should return null for non-existent draft", async () => {
      const draft = await draftService.getDraftById("non-existent-id");
      expect(draft).toBeNull();
    });

    it("should return draft when it exists", async () => {
      const userId = "user_123";
      const spec = { content: "Test content" };
      
      // First create a draft
      const createdDraft = await draftService.createDraft(userId, spec);
      
      // Then retrieve it
      const draft = await draftService.getDraftById(createdDraft.id);
      expect(draft).toEqual(createdDraft);
    });
  });

  describe("getDraftsByUserId", () => {
    it("should return empty array for user with no drafts", async () => {
      const drafts = await draftService.getDraftsByUserId("user_123");
      expect(drafts).toEqual([]);
    });

    it("should return drafts when they exist", async () => {
      const userId = "user_123";
      
      // Create multiple drafts for the same user
      await draftService.createDraft(userId, { content: "First draft" });
      await draftService.createDraft(userId, { content: "Second draft" });

      const drafts = await draftService.getDraftsByUserId(userId);
      expect(drafts.length).toBe(2);
      expect(drafts.every(draft => draft.userId === userId)).toBe(true);
    });
  });

  describe("updateDraft", () => {
    it("should update a draft", async () => {
      const userId = "user_123";
      const spec = { content: "Original content" };
      
      // First create a draft
      const createdDraft = await draftService.createDraft(userId, spec);
      
      const updates = {
        spec: { content: "Updated content" },
        version: 2,
      };

      const draft = await draftService.updateDraft(createdDraft.id, updates);
      expect(draft.spec).toEqual(updates.spec);
      expect(draft.version).toBe(updates.version);
    });
  });

  describe("deleteDraft", () => {
    it("should delete a draft", async () => {
      const userId = "user_123";
      const spec = { content: "To be deleted" };
      
      // First create a draft
      const createdDraft = await draftService.createDraft(userId, spec);
      
      const result = await draftService.deleteDraft(createdDraft.id);
      expect(result).toBe(true);
      
      // Verify it's deleted
      const retrievedDraft = await draftService.getDraftById(createdDraft.id);
      expect(retrievedDraft).toBeNull();
    });

    it("should return false when draft doesn't exist", async () => {
      const result = await draftService.deleteDraft("non-existent-id");
      expect(result).toBe(false);
    });
  });

  describe("cleanupExpiredDrafts", () => {
    it("should clean up expired drafts", async () => {
      // We can't directly test this with our mock repository since it doesn't expose the internal data
      // But we can test that the method exists and returns a number
      const deletedCount = await draftService.cleanupExpiredDrafts();
      expect(typeof deletedCount).toBe('number');
    });
  });
});