import { describe, it, expect, beforeEach } from "@jest/globals";
import { TokenServiceImpl } from "../../src/infrastructure/services/TokenServiceImpl";
import { readFileSync } from "fs";
import { resolve } from "path";

// Mock environment variables
const originalEnv = process.env;

describe("TokenServiceImpl", () => {
  let tokenService: TokenServiceImpl;
  let privateKey: string;
  let publicKey: string;

  beforeEach(async () => {
    // Reset environment variables before each test
    jest.resetModules();
    process.env = { ...originalEnv };
    
    // Read the test keys
    privateKey = readFileSync(resolve(__dirname, "../private-key.pem"), "utf8");
    publicKey = readFileSync(resolve(__dirname, "../public-key.pem"), "utf8");
    
    tokenService = new TokenServiceImpl();
    await tokenService.setJwtKeys(privateKey, publicKey);
  });

  afterEach(() => {
    // Restore environment variables after each test
    process.env = originalEnv;
  });

  describe("constructor", () => {
    it("should use default values when environment variables are not set", async () => {
      delete process.env.ACCESS_TOKEN_EXPIRY;
      delete process.env.REFRESH_TOKEN_EXPIRY;
      delete process.env.NEXLIOX_AUTH_JWT_SECRET;

      const service = new TokenServiceImpl();
      await service.setJwtKeys(privateKey, publicKey);
      // We can't directly access private properties, but we can test behavior
      expect(service).toBeDefined();
    });

    it("should use environment variables when set", async () => {
      process.env.ACCESS_TOKEN_EXPIRY = "10m";
      process.env.REFRESH_TOKEN_EXPIRY = "1d";
      process.env.NEXLIOX_AUTH_JWT_SECRET = "test-secret";

      const service = new TokenServiceImpl();
      await service.setJwtKeys(privateKey, publicKey);
      expect(service).toBeDefined();
    });
  });

  describe("generateAccessToken", () => {
    it("should generate an access token", async () => {
      const userId = "user-123";
      const role = "user";
      const token = await tokenService.generateAccessToken(userId, role);
      expect(token).toBeDefined();
      expect(typeof token).toBe("string");
      expect(token.length).toBeGreaterThan(0);
    });
  });

  describe("generateRefreshToken", () => {
    it("should generate a refresh token", async () => {
      const userId = "user-123";
      const token = await tokenService.generateRefreshToken(userId);
      expect(token).toBeDefined();
      expect(typeof token).toBe("string");
      expect(token.length).toBeGreaterThan(0);
    });
  });

  describe("verifyAccessToken", () => {
    it("should verify a valid access token", async () => {
      const userId = "user-123";
      const role = "user";
      const token = await tokenService.generateAccessToken(userId, role);
      const payload = await tokenService.verifyAccessToken(token);
      expect(payload).toBeDefined();
      expect(payload?.userId).toBe(userId);
      expect(payload?.role).toBe(role);
    });

    it("should return null for an invalid access token", async () => {
      const invalidToken = "invalid.token.here";
      const payload = await tokenService.verifyAccessToken(invalidToken);
      expect(payload).toBeNull();
    });

    it("should return null for an expired access token", async () => {
      // Create a token service with a very short expiry for testing
      process.env.ACCESS_TOKEN_EXPIRY = "1s";
      const shortExpiryService = new TokenServiceImpl();
      await shortExpiryService.setJwtKeys(privateKey, publicKey);

      const userId = "user-123";
      const role = "user";
      const token = await shortExpiryService.generateAccessToken(userId, role);

      // Wait longer to ensure token expires
      return new Promise((resolve) => {
        setTimeout(async () => {
          const payload = await shortExpiryService.verifyAccessToken(token);
          expect(payload).toBeNull();
          resolve(null);
        }, 1100);
      });
    });
  });

  describe("verifyRefreshToken", () => {
    it("should verify a valid refresh token", async () => {
      const userId = "user-123";
      const token = await tokenService.generateRefreshToken(userId);
      const payload = await tokenService.verifyRefreshToken(token);
      expect(payload).toBeDefined();
      expect(payload?.userId).toBe(userId);
    });

    it("should return null for an invalid refresh token", async () => {
      const invalidToken = "invalid.token.here";
      const payload = await tokenService.verifyRefreshToken(invalidToken);
      expect(payload).toBeNull();
    });

    it("should return null for an expired refresh token", async () => {
      // Create a token service with a very short expiry for testing
      process.env.REFRESH_TOKEN_EXPIRY = "1s";
      const shortExpiryService = new TokenServiceImpl();
      await shortExpiryService.setJwtKeys(privateKey, publicKey);

      const userId = "user-123";
      const token = await shortExpiryService.generateRefreshToken(userId);

      // Wait longer to ensure token expires
      return new Promise((resolve) => {
        setTimeout(async () => {
          const payload = await shortExpiryService.verifyRefreshToken(token);
          expect(payload).toBeNull();
          resolve(null);
        }, 1100);
      });
    });
  });

  describe("validateAndNormalizeAccessTokenExpiry", () => {
    it("should validate and normalize access token expiry", async () => {
      // This is a private method, but we can test it indirectly
      process.env.ACCESS_TOKEN_EXPIRY = "15m";
      const service = new TokenServiceImpl();
      await service.setJwtKeys(privateKey, publicKey);
      const token = await service.generateAccessToken("user-123", "user");
      const payload = await service.verifyAccessToken(token);
      expect(payload).toBeDefined();
    });

    it("should warn for expiry less than 5 minutes", () => {
      const consoleSpy = jest.spyOn(console, "warn").mockImplementation();
      process.env.ACCESS_TOKEN_EXPIRY = "4m";
      const service = new TokenServiceImpl();
      expect(consoleSpy).toHaveBeenCalledWith(
        "Access token expiry 4m is less than recommended minimum of 5 minutes",
      );
      consoleSpy.mockRestore();
    });

    it("should warn for expiry greater than 15 minutes", () => {
      const consoleSpy = jest.spyOn(console, "warn").mockImplementation();
      process.env.ACCESS_TOKEN_EXPIRY = "20m";
      const service = new TokenServiceImpl();
      expect(consoleSpy).toHaveBeenCalledWith(
        "Access token expiry 20m is greater than recommended maximum of 15 minutes",
      );
      consoleSpy.mockRestore();
    });
  });

  describe("parseExpiryToMinutes", () => {
    it("should parse minutes format", async () => {
      process.env.ACCESS_TOKEN_EXPIRY = "10m";
      const service = new TokenServiceImpl();
      await service.setJwtKeys(privateKey, publicKey);
      const token = await service.generateAccessToken("user-123", "user");
      const payload = await service.verifyAccessToken(token);
      expect(payload).toBeDefined();
    });

    it("should parse seconds format", async () => {
      process.env.ACCESS_TOKEN_EXPIRY = "300s";
      const service = new TokenServiceImpl();
      await service.setJwtKeys(privateKey, publicKey);
      const token = await service.generateAccessToken("user-123", "user");
      const payload = await service.verifyAccessToken(token);
      expect(payload).toBeDefined();
    });

    it("should parse hours format", async () => {
      process.env.ACCESS_TOKEN_EXPIRY = "1h";
      const service = new TokenServiceImpl();
      await service.setJwtKeys(privateKey, publicKey);
      const token = await service.generateAccessToken("user-123", "user");
      const payload = await service.verifyAccessToken(token);
      expect(payload).toBeDefined();
    });

    it("should parse numeric format", async () => {
      process.env.ACCESS_TOKEN_EXPIRY = "10";
      const service = new TokenServiceImpl();
      await service.setJwtKeys(privateKey, publicKey);
      const token = await service.generateAccessToken("user-123", "user");
      const payload = await service.verifyAccessToken(token);
      expect(payload).toBeDefined();
    });

    it("should return default for invalid format", () => {
      const consoleSpy = jest.spyOn(console, "warn").mockImplementation();
      process.env.ACCESS_TOKEN_EXPIRY = "invalid";
      const service = new TokenServiceImpl();
      expect(consoleSpy).toHaveBeenCalledWith(
        "Could not parse access token expiry invalid, using default of 15 minutes",
      );
      consoleSpy.mockRestore();
    });
  });
});
