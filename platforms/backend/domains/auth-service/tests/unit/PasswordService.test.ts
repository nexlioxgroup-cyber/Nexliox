import { PasswordServiceImpl } from "../../src/infrastructure/services/PasswordServiceImpl";

describe("PasswordService", () => {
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
  });

  describe("verifyPassword", () => {
    it("should verify a correct password", async () => {
      const password = "SecurePass123!";
      const hash = await passwordService.hashPassword(password);
      const isValid = await passwordService.verifyPassword(password, hash);

      expect(isValid).toBe(true);
    });

    it("should reject an incorrect password", async () => {
      const password = "SecurePass123!";
      const wrongPassword = "WrongPass123!";
      const hash = await passwordService.hashPassword(password);
      const isValid = await passwordService.verifyPassword(wrongPassword, hash);

      expect(isValid).toBe(false);
    });
  });

  describe("validatePasswordStrength", () => {
    it("should validate a strong password", () => {
      const password = "SecurePass123!";
      const isValid = passwordService.validatePasswordStrength(password);

      expect(isValid).toBe(true);
    });

    it("should reject a weak password (too short)", () => {
      const password = "weak";
      const isValid = passwordService.validatePasswordStrength(password);

      expect(isValid).toBe(false);
    });

    it("should reject a weak password (no uppercase)", () => {
      const password = "securepass123!";
      const isValid = passwordService.validatePasswordStrength(password);

      expect(isValid).toBe(false);
    });

    it("should reject a weak password (no lowercase)", () => {
      const password = "SECUREPASS123!";
      const isValid = passwordService.validatePasswordStrength(password);

      expect(isValid).toBe(false);
    });

    it("should reject a weak password (no digit)", () => {
      const password = "SecurePass!";
      const isValid = passwordService.validatePasswordStrength(password);

      expect(isValid).toBe(false);
    });

    it("should reject a weak password (no special character)", () => {
      const password = "SecurePass123";
      const isValid = passwordService.validatePasswordStrength(password);

      expect(isValid).toBe(false);
    });
  });
});
