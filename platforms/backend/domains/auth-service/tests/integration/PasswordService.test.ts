import { describe, it, expect, beforeEach } from "@jest/globals";
import { PasswordServiceImpl } from "../../src/infrastructure/services/PasswordServiceImpl";

describe("PasswordServiceImpl Integration", () => {
  let passwordService: PasswordServiceImpl;

  beforeEach(() => {
    passwordService = new PasswordServiceImpl();
  });

  describe("Password Hashing and Verification", () => {
    it("should hash and verify passwords correctly", async () => {
      const password = "SecurePass123!";

      // Hash the password
      const hash = await passwordService.hashPassword(password);
      expect(hash).toBeDefined();
      expect(typeof hash).toBe("string");
      expect(hash.length).toBeGreaterThan(0);

      // Verify correct password
      const isValid = await passwordService.verifyPassword(password, hash);
      expect(isValid).toBe(true);

      // Verify incorrect password
      const isInvalid = await passwordService.verifyPassword(
        "WrongPassword123!",
        hash,
      );
      expect(isInvalid).toBe(false);
    });

    it("should generate different hashes for the same password", async () => {
      const password = "SecurePass123!";

      // Hash the password twice
      const hash1 = await passwordService.hashPassword(password);
      const hash2 = await passwordService.hashPassword(password);

      // Verify both hashes work for verification
      expect(await passwordService.verifyPassword(password, hash1)).toBe(true);
      expect(await passwordService.verifyPassword(password, hash2)).toBe(true);

      // But the hashes should be different (due to salt)
      expect(hash1).not.toBe(hash2);
    });
  });

  describe("Password Strength Validation", () => {
    it("should validate strong passwords", () => {
      const strongPasswords = [
        "SecurePass123!",
        "MyP@ssw0rd2023",
        "Complex!Password99",
      ];

      for (const password of strongPasswords) {
        const isValid = passwordService.validatePasswordStrength(password);
        expect(isValid).toBe(true);
      }
    });

    it("should reject weak passwords", () => {
      const weakPasswords = [
        "weak", // Too short
        "nouppercase1!", // No uppercase
        "NOLOWERCASE1!", // No lowercase
        "NoDigits!", // No digits
        "NoSpecialChars1", // No special characters
        "A".repeat(129) + "b1!", // Too long
      ];

      for (const password of weakPasswords) {
        const isValid = passwordService.validatePasswordStrength(password);
        expect(isValid).toBe(false);
      }
    });

    it("should validate password length boundaries", () => {
      // Minimum length (8 characters)
      const minLengthPassword = "Aa1!5678";
      expect(passwordService.validatePasswordStrength(minLengthPassword)).toBe(
        true,
      );

      // Maximum length (128 characters)
      const maxLengthPassword = "A".repeat(125) + "a1!";
      expect(passwordService.validatePasswordStrength(maxLengthPassword)).toBe(
        true,
      );

      // Too short
      const tooShortPassword = "Aa1!567";
      expect(passwordService.validatePasswordStrength(tooShortPassword)).toBe(
        false,
      );

      // Too long
      const tooLongPassword = "A".repeat(129) + "a1!";
      expect(passwordService.validatePasswordStrength(tooLongPassword)).toBe(
        false,
      );
    });
  });

  describe("Performance", () => {
    it("should have reasonable hashing performance", async () => {
      const password = "SecurePass123!";

      const start = Date.now();
      const hash = await passwordService.hashPassword(password);
      const end = Date.now();

      // Hashing should take less than 1 second (typically much less)
      expect(end - start).toBeLessThan(1000);

      // Verify the hash
      const isValid = await passwordService.verifyPassword(password, hash);
      expect(isValid).toBe(true);
    });
  });
});
