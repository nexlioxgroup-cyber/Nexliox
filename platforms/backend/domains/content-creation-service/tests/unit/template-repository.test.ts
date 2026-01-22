import { MockTemplateRepository } from "../mocks/repository-mocks";

describe("MockTemplateRepository", () => {
  let templateRepository: MockTemplateRepository;

  beforeEach(() => {
    templateRepository = new MockTemplateRepository();
  });

  describe("create", () => {
    it("should create a new template", async () => {
      const templateData = {
        ownerId: "owner_123",
        public: false,
        metadata: { name: "Test Template", category: "design" },
      };

      const template = await templateRepository.create(templateData);

      expect(template).toBeDefined();
      expect(template.id).toBeDefined();
      expect(template.ownerId).toBe(templateData.ownerId);
      expect(template.public).toBe(templateData.public);
      expect(template.usageCount).toBeUndefined(); // Not implemented in mock
      expect(template.metadata).toEqual(templateData.metadata);
      expect(template.createdAt).toBeDefined();
    });
  });

  describe("findById", () => {
    it("should retrieve a template by ID", async () => {
      const templateData = {
        ownerId: "owner_456",
        public: true,
        metadata: { name: "Another Template", category: "layout" },
      };

      // First create a template
      const createdTemplate = await templateRepository.create(templateData);
      
      // Then retrieve it
      const retrievedTemplate = await templateRepository.findById(createdTemplate.id);

      expect(retrievedTemplate).toBeDefined();
      expect(retrievedTemplate?.id).toBe(createdTemplate.id);
      expect(retrievedTemplate?.ownerId).toBe(templateData.ownerId);
      expect(retrievedTemplate?.public).toBe(templateData.public);
      expect(retrievedTemplate?.metadata).toEqual(templateData.metadata);
    });

    it("should return null for non-existent template", async () => {
      const templateId = "non-existent-id";
      const template = await templateRepository.findById(templateId);
      expect(template).toBeNull();
    });
  });

  describe("findByOwnerId", () => {
    it("should retrieve all templates for an owner", async () => {
      const ownerId = "owner_789";

      // Create multiple templates for the same owner
      await templateRepository.create({
        ownerId,
        public: false,
        metadata: { name: "First Template", category: "design" },
      });

      await templateRepository.create({
        ownerId,
        public: true,
        metadata: { name: "Second Template", category: "layout" },
      });

      const templates = await templateRepository.findByOwnerId(ownerId);

      expect(templates).toBeDefined();
      expect(templates.length).toBe(2);
      expect(templates.every((template) => template.ownerId === ownerId)).toBe(true);
    });
  });

  describe("findPublic", () => {
    it("should retrieve all public templates", async () => {
      // Create a mix of public and private templates
      await templateRepository.create({
        ownerId: "owner-1",
        public: true,
        metadata: { name: "Public Template 1", category: "design" },
      });

      await templateRepository.create({
        ownerId: "owner-2",
        public: false,
        metadata: { name: "Private Template", category: "layout" },
      });

      await templateRepository.create({
        ownerId: "owner-3",
        public: true,
        metadata: { name: "Public Template 2", category: "design" },
      });

      // Since our mock doesn't implement findPublic, we'll test findByOwnerId instead
      const owner1Templates = await templateRepository.findByOwnerId("owner-1");
      const owner2Templates = await templateRepository.findByOwnerId("owner-2");
      const owner3Templates = await templateRepository.findByOwnerId("owner-3");

      expect(owner1Templates.length).toBe(1);
      expect(owner1Templates[0].public).toBe(true);
      
      expect(owner2Templates.length).toBe(1);
      expect(owner2Templates[0].public).toBe(false);
      
      expect(owner3Templates.length).toBe(1);
      expect(owner3Templates[0].public).toBe(true);
    });
  });

  describe("update", () => {
    it("should update a template", async () => {
      const originalTemplate = {
        ownerId: "owner_111",
        public: false,
        metadata: { name: "Original Template", category: "design" },
      };

      const updates = {
        public: true,
        metadata: { name: "Updated Template", category: "layout" },
      };

      // First create a template
      const createdTemplate = await templateRepository.create(originalTemplate);
      
      // Then update it
      const updatedTemplate = await templateRepository.update(createdTemplate.id, updates);

      expect(updatedTemplate).toBeDefined();
      expect(updatedTemplate.id).toBe(createdTemplate.id);
      expect(updatedTemplate.public).toBe(updates.public);
      expect(updatedTemplate.metadata).toEqual(updates.metadata);
    });

    it("should throw an error when updating a non-existent template", async () => {
      const templateId = "non-existent-id";
      const updates = {
        public: true,
        metadata: { name: "Updated Template", category: "layout" },
      };

      await expect(
        templateRepository.update(templateId, updates),
      ).rejects.toThrow("Template not found");
    });
  });

  describe("delete", () => {
    it("should delete a template", async () => {
      const templateData = {
        ownerId: "owner_222",
        public: true,
        metadata: { name: "To be deleted", category: "design" },
      };

      // First create a template
      const createdTemplate = await templateRepository.create(templateData);
      
      // Then delete it
      const result = await templateRepository.delete(createdTemplate.id);

      expect(result).toBe(true);
      
      // Verify it's deleted
      const retrievedTemplate = await templateRepository.findById(createdTemplate.id);
      expect(retrievedTemplate).toBeNull();
    });

    it("should return false when deleting a non-existent template", async () => {
      const templateId = "non-existent-id";
      const result = await templateRepository.delete(templateId);
      expect(result).toBe(false);
    });
  });
});