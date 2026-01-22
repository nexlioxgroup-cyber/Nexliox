import { describe, it, expect, beforeEach } from "@jest/globals";
import { PasswordServiceImpl } from "../../src/infrastructure/services/PasswordServiceImpl";

describe("PasswordServiceImpl", () => {
  let passwordService: PasswordServiceImpl;

  beforeEach(() => {
    passwordService = new PasswordServiceImpl();
  });

  describe("hashPassword", () => {
    it("should hash a password", async () => {
      const password = "SecurePass123!";
      const hash = await passwordService.hashPassword(password);
      expect(hash).toBeDefined();
      expect(typeof hash).toBe("string");
      expect(hash.length).toBeGreaterThan(0);
    });

    it("should generate different hashes for the same password", async () => {
      const password = "SecurePass123!";
      const hash1 = await passwordService.hashPassword(password);
      const hash2 = await passwordService.hashPassword(password);
      expect(hash1).not.toBe(hash2);
    });
  });

  describe("verifyPassword", () => {
    it("should verify a correct password", async () => {
      const password = "SecurePass123!";
      const hash = await passwordService.hashPassword(password);
      const result = await passwordService.verifyPassword(password, hash);
      expect(result).toBe(true);
    });

    it("should reject an incorrect password", async () => {
      const password = "SecurePass123!";
      const wrongPassword = "WrongPassword123!";
      const hash = await passwordService.hashPassword(password);
      const result = await passwordService.verifyPassword(wrongPassword, hash);
      expect(result).toBe(false);
    });
  });

  describe("validatePasswordStrength", () => {
    it("should validate a strong password", () => {
      const strongPassword = "SecurePass123!";
      const result = passwordService.validatePasswordStrength(strongPassword);
      expect(result).toBe(true);
    });

    it("should reject a password that is too short", () => {
      const shortPassword = "Shrt1!";
      const result = passwordService.validatePasswordStrength(shortPassword);
      expect(result).toBe(false);
    });

    it("should reject a password without uppercase letters", () => {
      const noUppercase = "securepass123!";
      const result = passwordService.validatePasswordStrength(noUppercase);
      expect(result).toBe(false);
    });

    it("should reject a password without lowercase letters", () => {
      const noLowercase = "SECUREPASS123!";
      const result = passwordService.validatePasswordStrength(noLowercase);
      expect(result).toBe(false);
    });

    it("should reject a password without digits", () => {
      const noDigits = "SecurePassword!";
      const result = passwordService.validatePasswordStrength(noDigits);
      expect(result).toBe(false);
    });

    it("should reject a password without special characters", () => {
      const noSpecial = "SecurePass123";
      const result = passwordService.validatePasswordStrength(noSpecial);
      expect(result).toBe(false);
    });

    it("should reject a password that is too long", () => {
      const tooLong = "A".repeat(129) + "Bb1!";
      const result = passwordService.validatePasswordStrength(tooLong);
      expect(result).toBe(false);
    });
  });
});
