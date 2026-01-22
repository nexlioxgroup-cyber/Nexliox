import {
  publishEvent,
  getCachedOrFetch,
  withLatencyTracking,
  incrementCounter,
  recordGauge,
  generateUUID,
  validateRequired,
  validateStringLength,
} from "../../src/application/services/utils/BaseServiceUtils";

describe("BaseServiceUtils", () => {
  describe("validateRequired", () => {
    it("should return the value if it is not null or undefined", () => {
      const value = "test";
      const result = validateRequired(value, "testField");
      expect(result).toBe(value);
    });

    it("should throw an error if the value is null", () => {
      expect(() => validateRequired(null, "testField")).toThrow(
        "testField is required",
      );
    });

    it("should throw an error if the value is undefined", () => {
      expect(() => validateRequired(undefined, "testField")).toThrow(
        "testField is required",
      );
    });
  });

  describe("validateStringLength", () => {
    it("should not throw an error if the string length is within the valid range", () => {
      expect(() => validateStringLength("test", "testField", 1, 10)).not.toThrow();
    });

    it("should throw an error if the string is too short", () => {
      expect(() => validateStringLength("t", "testField", 5, 10)).toThrow(
        "testField must be between 5 and 10 characters",
      );
    });

    it("should throw an error if the string is too long", () => {
      expect(() => validateStringLength("this is a very long string", "testField", 1, 10)).toThrow(
        "testField must be between 1 and 10 characters",
      );
    });
  });

  describe("generateUUID", () => {
    it("should generate a UUID-like string", () => {
      const uuid = generateUUID();
      expect(uuid).toMatch(
        /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i,
      );
    });

    it("should generate unique UUIDs", () => {
      const uuid1 = generateUUID();
      const uuid2 = generateUUID();
      expect(uuid1).not.toBe(uuid2);
    });
  });
});