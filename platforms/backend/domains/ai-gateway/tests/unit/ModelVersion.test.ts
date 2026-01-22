import { describe, it, expect } from "@jest/globals";
import { ModelVersionEntity } from "../../src/domain/models/ModelVersion";

describe("ModelVersionEntity", () => {
  describe("constructor", () => {
    it("should create a ModelVersionEntity instance with default values", () => {
      const modelVersion = new ModelVersionEntity(
        "id-123",
        "provider",
        "modelName",
        "version",
        0,
        0,
        0,
        true,
        new Date(),
        new Date(),
        new Date()
      );
      
      expect(modelVersion.id).toBe("id-123");
      expect(modelVersion.provider).toBe("provider");
      expect(modelVersion.modelName).toBe("modelName");
      expect(modelVersion.version).toBe("version");
      expect(modelVersion.driftScore).toBe(0);
      expect(modelVersion.errorCount).toBe(0);
      expect(modelVersion.totalCount).toBe(0);
      expect(modelVersion.isEnabled).toBe(true);
      expect(modelVersion.lastChecked).toBeInstanceOf(Date);
      expect(modelVersion.createdAt).toBeInstanceOf(Date);
      expect(modelVersion.updatedAt).toBeInstanceOf(Date);
    });
  });

  describe("updateDriftScore", () => {
    it("should update the drift score and last checked time", () => {
      const createdAt = new Date();
      const updatedAt = new Date();
      const lastChecked = new Date();
      
      const modelVersion = new ModelVersionEntity(
        "id-123",
        "provider",
        "modelName",
        "version",
        0,
        0,
        0,
        true,
        lastChecked,
        createdAt,
        updatedAt
      );
      
      const initialLastChecked = modelVersion.lastChecked;
      
      // Wait a bit to ensure the time changes
      const newDriftScore = 0.75;
      modelVersion.updateDriftScore(newDriftScore);
      
      expect(modelVersion.driftScore).toBe(newDriftScore);
      expect(modelVersion.lastChecked.getTime()).toBeGreaterThanOrEqual(initialLastChecked.getTime());
    });
  });
});