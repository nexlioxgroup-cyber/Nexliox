import { describe, it, expect, beforeEach } from "@jest/globals";
import { FeatureFlagService } from "../../src/application/services/FeatureFlagService";

describe("FeatureFlagService", () => {
  let featureFlagService: FeatureFlagService;

  beforeEach(() => {
    featureFlagService = new FeatureFlagService();
  });

  describe("registerFeatureFlag", () => {
    it("should register a new feature flag", () => {
      const flag = featureFlagService.registerFeatureFlag("test-feature", "Test feature description", true, 100);
      
      expect(flag).toBeDefined();
      expect(flag.name).toBe("test-feature");
      expect(flag.enabled).toBe(true);
      expect(flag.createdAt).toBeDefined();
    });

    it("should register feature flag with default enabled state", () => {
      const flag = featureFlagService.registerFeatureFlag("test-feature", "Test feature description");
      
      expect(flag).toBeDefined();
      expect(flag.enabled).toBe(false);
    });
  });

  describe("isFeatureEnabled", () => {
    it("should return true for enabled feature flag with 100% rollout", () => {
      featureFlagService.registerFeatureFlag("enabled-feature", "Enabled feature description", true, 100);
      const isEnabled = featureFlagService.isFeatureEnabled("enabled-feature");
      expect(isEnabled).toBe(true);
    });

    it("should return false for disabled feature flag", () => {
      featureFlagService.registerFeatureFlag("disabled-feature", "Disabled feature description", false, 100);
      const isEnabled = featureFlagService.isFeatureEnabled("disabled-feature");
      expect(isEnabled).toBe(false);
    });

    it("should return false for non-existent feature flag", () => {
      const isEnabled = featureFlagService.isFeatureEnabled("non-existent-feature");
      expect(isEnabled).toBe(false);
    });
  });

  describe("getFeatureFlagByName", () => {
    it("should retrieve existing feature flag", () => {
      const registeredFlag = featureFlagService.registerFeatureFlag("test-feature", "Test feature description", true, 100);
      const retrievedFlag = featureFlagService.getFeatureFlagByName("test-feature");
      
      expect(retrievedFlag).toBeDefined();
      expect(retrievedFlag?.name).toBe("test-feature");
      expect(retrievedFlag?.enabled).toBe(true);
    });

    it("should return undefined for non-existent feature flag", () => {
      const flag = featureFlagService.getFeatureFlagByName("non-existent-feature");
      expect(flag).toBeUndefined();
    });
  });

  describe("getAllFeatureFlags", () => {
    it("should return all registered feature flags", () => {
      featureFlagService.registerFeatureFlag("feature-1", "Feature 1 description", true, 100);
      featureFlagService.registerFeatureFlag("feature-2", "Feature 2 description", false, 100);
      
      const flags = featureFlagService.getAllFeatureFlags();
      expect(flags).toHaveLength(2);
      expect(flags.some(f => f.name === "feature-1")).toBe(true);
      expect(flags.some(f => f.name === "feature-2")).toBe(true);
    });

    it("should return empty array when no feature flags registered", () => {
      const flags = featureFlagService.getAllFeatureFlags();
      expect(flags).toHaveLength(0);
    });
  });

  describe("updateFeatureFlagStatus", () => {
    it("should update existing feature flag", () => {
      featureFlagService.registerFeatureFlag("test-feature", "Test feature description", false, 100);
      featureFlagService.updateFeatureFlagStatus("test-feature", true);
      
      const isEnabled = featureFlagService.isFeatureEnabled("test-feature");
      expect(isEnabled).toBe(true);
    });

    it("should not throw error when updating non-existent feature flag", () => {
      expect(() => {
        featureFlagService.updateFeatureFlagStatus("non-existent-feature", true);
      }).not.toThrow();
    });
  });

  describe("updateFeatureFlagRollout", () => {
    it("should update rollout percentage for existing feature flag", () => {
      featureFlagService.registerFeatureFlag("test-feature", "Test feature description", true, 50);
      featureFlagService.updateFeatureFlagRollout("test-feature", 100);
      
      const flag = featureFlagService.getFeatureFlagByName("test-feature");
      expect(flag?.rolloutPercentage).toBe(100);
    });

    it("should not throw error when updating rollout for non-existent feature flag", () => {
      expect(() => {
        featureFlagService.updateFeatureFlagRollout("non-existent-feature", 50);
      }).not.toThrow();
    });
  });

  describe("getFeatureFlag", () => {
    it("should retrieve existing feature flag by ID", () => {
      const registeredFlag = featureFlagService.registerFeatureFlag("test-feature", "Test feature description", true, 100);
      const retrievedFlag = featureFlagService.getFeatureFlag(registeredFlag.id);
      
      expect(retrievedFlag).toBeDefined();
      expect(retrievedFlag?.name).toBe("test-feature");
      expect(retrievedFlag?.id).toBe(registeredFlag.id);
    });

    it("should return undefined for non-existent feature flag ID", () => {
      const flag = featureFlagService.getFeatureFlag("non-existent-id");
      expect(flag).toBeUndefined();
    });
  });
});