import { MockDraftRepository } from "../mocks/repository-mocks";

describe("MockDraftRepository", () => {
  let draftRepository: MockDraftRepository;

  beforeEach(() => {
    draftRepository = new MockDraftRepository();
  });

  describe("create", () => {
    it("should create a new draft", async () => {
      const draftData = {
        userId: "user_123",
        spec: { content: "Test content" },
        version: 1,
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
      };

      const draft = await draftRepository.create(draftData);

      expect(draft).toBeDefined();
      expect(draft.id).toBeDefined();
      expect(draft.userId).toBe(draftData.userId);
      expect(draft.spec).toEqual(draftData.spec);
      expect(draft.version).toBe(draftData.version);
      expect(draft.createdAt).toBeDefined();
      expect(draft.updatedAt).toBeDefined();
      // Compare dates
      expect(draft.expiresAt.getTime()).toEqual(draftData.expiresAt.getTime());
    });
  });

  describe("findById", () => {
    it("should retrieve a draft by ID", async () => {
      const draftData = {
        userId: "user_456",
        spec: { content: "Another test content" },
        version: 1,
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      };

      // First create a draft
      const createdDraft = await draftRepository.create(draftData);
      
      // Then retrieve it
      const retrievedDraft = await draftRepository.findById(createdDraft.id);

      expect(retrievedDraft).toBeDefined();
      expect(retrievedDraft?.id).toBe(createdDraft.id);
      expect(retrievedDraft?.userId).toBe(draftData.userId);
      expect(retrievedDraft?.spec).toEqual(draftData.spec);
      // Compare dates
      expect(retrievedDraft?.expiresAt.getTime()).toEqual(draftData.expiresAt.getTime());
    });

    it("should return null for non-existent draft", async () => {
      const draftId = "non-existent-id";
      const draft = await draftRepository.findById(draftId);
      expect(draft).toBeNull();
    });
  });

  describe("findByUserId", () => {
    it("should retrieve all drafts for a user", async () => {
      const userId = "user_789";
      const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);

      // Create multiple drafts for the same user
      await draftRepository.create({
        userId,
        spec: { content: "First draft" },
        version: 1,
        expiresAt,
      });

      await draftRepository.create({
        userId,
        spec: { content: "Second draft" },
        version: 1,
        expiresAt,
      });

      const drafts = await draftRepository.findByUserId(userId);

      expect(drafts).toBeDefined();
      expect(drafts.length).toBe(2);
      expect(drafts.every((draft) => draft.userId === userId)).toBe(true);
    });
  });

  describe("update", () => {
    it("should update a draft", async () => {
      const originalDraft = {
        userId: "user_999",
        spec: { content: "Original content" },
        version: 1,
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      };

      const updates = {
        spec: { content: "Updated content" },
        version: 2,
      };

      // First create a draft
      const createdDraft = await draftRepository.create(originalDraft);
      
      // Then update it
      const updatedDraft = await draftRepository.update(createdDraft.id, updates);

      expect(updatedDraft).toBeDefined();
      expect(updatedDraft.id).toBe(createdDraft.id);
      expect(updatedDraft.spec).toEqual(updates.spec);
      expect(updatedDraft.version).toBe(updates.version);
    });

    it("should throw an error when updating a non-existent draft", async () => {
      const draftId = "non-existent-id";
      const updates = {
        spec: { content: "Updated content" },
        version: 2,
      };

      await expect(
        draftRepository.update(draftId, updates),
      ).rejects.toThrow("Draft not found");
    });
  });

  describe("delete", () => {
    it("should delete a draft", async () => {
      const draftData = {
        userId: "user_111",
        spec: { content: "To be deleted" },
        version: 1,
        expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      };

      // First create a draft
      const createdDraft = await draftRepository.create(draftData);
      
      // Then delete it
      const result = await draftRepository.delete(createdDraft.id);

      expect(result).toBe(true);
      
      // Verify it's deleted
      const retrievedDraft = await draftRepository.findById(createdDraft.id);
      expect(retrievedDraft).toBeNull();
    });

    it("should return false when deleting a non-existent draft", async () => {
      const draftId = "non-existent-id";
      const result = await draftRepository.delete(draftId);
      expect(result).toBe(false);
    });
  });

  describe("deleteExpired", () => {
    it("should delete expired drafts", async () => {
      const pastDate = new Date(Date.now() - 24 * 60 * 60 * 1000); // 1 day ago
      
      // Create an expired draft
      await draftRepository.create({
        userId: "user_222",
        spec: { content: "Expired draft" },
        version: 1,
        expiresAt: pastDate,
      });

      // Create a non-expired draft
      await draftRepository.create({
        userId: "user_222",
        spec: { content: "Non-expired draft" },
        version: 1,
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000), // 1 day from now
      });

      const deletedCount = await draftRepository.deleteExpired();

      expect(deletedCount).toBe(1);
      
      // Verify only the non-expired draft remains
      const allDrafts = await draftRepository.findByUserId("user_222");
      expect(allDrafts.length).toBe(1);
      expect(allDrafts[0].expiresAt > new Date()).toBe(true);
    });
  });
});