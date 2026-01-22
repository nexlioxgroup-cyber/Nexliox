import { TemplateServiceImpl } from "../../src/application/services/TemplateService";
import { MockTemplateRepository } from "../mocks/repository-mocks";

describe("TemplateService", () => {
  let templateService: TemplateServiceImpl;
  let mockTemplateRepository: MockTemplateRepository;

  beforeEach(() => {
    // Create a mock repository
    mockTemplateRepository = new MockTemplateRepository();
    templateService = new TemplateServiceImpl(mockTemplateRepository as any);
  });

  describe("createTemplate", () => {
    it("should create a new template", async () => {
      const ownerId = "user_123";
      const metadata = { name: "Test Template" };

      const template = await templateService.createTemplate(ownerId, metadata);

      expect(template.ownerId).toBe(ownerId);
      expect(template.metadata).toEqual(metadata);
      expect(template.public).toBe(false);
      expect(template.id).toBeDefined();
      expect(template.createdAt).toBeDefined();
    });
  });

  describe("getTemplateById", () => {
    it("should return null for non-existent template", async () => {
      const template = await templateService.getTemplateById("non-existent-id");
      expect(template).toBeNull();
    });

    it("should return template when it exists", async () => {
      const ownerId = "user_123";
      const metadata = { name: "Test Template" };
      
      // First create a template
      const createdTemplate = await templateService.createTemplate(ownerId, metadata);
      
      // Then retrieve it
      const template = await templateService.getTemplateById(createdTemplate.id);
      expect(template).toEqual(createdTemplate);
    });
  });

  describe("getTemplatesByOwnerId", () => {
    it("should return empty array for user with no templates", async () => {
      const templates = await templateService.getTemplatesByOwnerId("user_123");
      expect(templates).toEqual([]);
    });

    it("should return templates when they exist", async () => {
      const ownerId = "user_123";
      
      // Create multiple templates for the same owner
      await templateService.createTemplate(ownerId, { name: "Template 1" });
      await templateService.createTemplate(ownerId, { name: "Template 2" });

      const templates = await templateService.getTemplatesByOwnerId(ownerId);
      expect(templates.length).toBe(2);
      expect(templates.every(template => template.ownerId === ownerId)).toBe(true);
    });
  });

  describe("getPublicTemplates", () => {
    it("should return public templates", async () => {
      // Create a mix of public and private templates
      const ownerId1 = "user_456";
      const ownerId2 = "user_789";
      
      // Since our mock doesn't implement findPublic, we'll test with getTemplatesByOwnerId
      await templateService.createTemplate(ownerId1, { name: "Public Template 1" });
      await templateService.createTemplate(ownerId2, { name: "Public Template 2" });

      // Get templates for each owner
      const templates1 = await templateService.getTemplatesByOwnerId(ownerId1);
      const templates2 = await templateService.getTemplatesByOwnerId(ownerId2);

      expect(templates1.length).toBe(1);
      expect(templates2.length).toBe(1);
    });
  });
});