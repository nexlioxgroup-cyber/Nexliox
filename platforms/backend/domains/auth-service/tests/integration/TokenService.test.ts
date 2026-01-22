import { describe, it, expect, beforeEach } from "@jest/globals";
import { TokenServiceImpl } from "../../src/infrastructure/services/TokenServiceImpl";

// Save original environment
const originalEnv = process.env;

describe("TokenServiceImpl Integration", () => {
  let tokenService: TokenServiceImpl;

  beforeEach(() => {
    // Reset environment variables before each test
    jest.resetModules();
    process.env = { ...originalEnv };
    tokenService = new TokenServiceImpl();
  });

  afterEach(() => {
    // Restore environment variables after each test
    process.env = originalEnv;
  });

  describe("Token Generation", () => {
    it("should generate access tokens", async () => {
      const userId = "user-123";
      const role = "user";

      const token = await tokenService.generateAccessToken(userId, role);
      expect(token).toBeDefined();
      expect(typeof token).toBe("string");
      expect(token.length).toBeGreaterThan(0);
    });

    it("should generate refresh tokens", async () => {
      const userId = "user-123";

      const token = await tokenService.generateRefreshToken(userId);
      expect(token).toBeDefined();
      expect(typeof token).toBe("string");
      expect(token.length).toBeGreaterThan(0);
    });

    it("should generate unique tokens", async () => {
      const userId = "user-123";
      const role = "user";

      const token1 = await tokenService.generateAccessToken(userId, role);
      const token2 = await tokenService.generateAccessToken(userId, role);

      expect(token1).not.toBe(token2);
    });
  });

  describe("Token Verification", () => {
    it("should verify valid access tokens", async () => {
      const userId = "user-123";
      const role = "user";

      const token = await tokenService.generateAccessToken(userId, role);
      const payload = await tokenService.verifyAccessToken(token);

      expect(payload).toBeDefined();
      expect(payload?.userId).toBe(userId);
      expect(payload?.role).toBe(role);
    });

    it("should verify valid refresh tokens", async () => {
      const userId = "user-123";

      const token = await tokenService.generateRefreshToken(userId);
      const payload = await tokenService.verifyRefreshToken(token);

      expect(payload).toBeDefined();
      expect(payload?.userId).toBe(userId);
    });

    it("should reject invalid tokens", async () => {
      const invalidToken = "invalid.token.string";

      const accessPayload = await tokenService.verifyAccessToken(invalidToken);
      expect(accessPayload).toBeNull();

      const refreshPayload = await tokenService.verifyRefreshToken(invalidToken);
      expect(refreshPayload).toBeNull();
    });

    it("should reject expired tokens", async () => {
      // Create a token service with a very short expiry for testing
      process.env.ACCESS_TOKEN_EXPIRY = "1s";
      process.env.REFRESH_TOKEN_EXPIRY = "1s";
      const shortExpiryService = new TokenServiceImpl();

      const userId = "user-123";
      const role = "user";

      const accessToken = await shortExpiryService.generateAccessToken(userId, role);
      const refreshToken = await shortExpiryService.generateRefreshToken(userId);

      // Wait a bit to ensure tokens expire
      return new Promise((resolve) => {
        setTimeout(async () => {
          const accessPayload =
            await shortExpiryService.verifyAccessToken(accessToken);
          expect(accessPayload).toBeNull();

          const refreshPayload =
            await shortExpiryService.verifyRefreshToken(refreshToken);
          expect(refreshPayload).toBeNull();

          resolve(null);
        }, 1100);
      });
    });
  });

  describe("Configuration", () => {
    it("should use default configuration when environment variables are not set", async () => {
      delete process.env.ACCESS_TOKEN_EXPIRY;
      delete process.env.REFRESH_TOKEN_EXPIRY;
      delete process.env.NEXLIOX_AUTH_JWT_SECRET;

      const service = new TokenServiceImpl();

      const userId = "user-123";
      const role = "user";

      const token = await service.generateAccessToken(userId, role);
      const payload = await service.verifyAccessToken(token);

      expect(payload).toBeDefined();
      expect(payload?.userId).toBe(userId);
      expect(payload?.role).toBe(role);
    });

    it("should use custom configuration when environment variables are set", async () => {
      process.env.ACCESS_TOKEN_EXPIRY = "10m";
      process.env.REFRESH_TOKEN_EXPIRY = "1d";
      process.env.NEXLIOX_AUTH_JWT_SECRET = "custom-secret";

      const service = new TokenServiceImpl();

      const userId = "user-123";
      const role = "user";

      const token = await service.generateAccessToken(userId, role);
      const payload = await service.verifyAccessToken(token);

      expect(payload).toBeDefined();
      expect(payload?.userId).toBe(userId);
      expect(payload?.role).toBe(role);
    });

    it("should warn for invalid access token expiry configuration", () => {
      const consoleSpy = jest.spyOn(console, "warn").mockImplementation();

      process.env.ACCESS_TOKEN_EXPIRY = "invalid";
      const service = new TokenServiceImpl();

      expect(consoleSpy).toHaveBeenCalledWith(
        "Could not parse access token expiry invalid, using default of 15 minutes",
      );

      consoleSpy.mockRestore();
    });
  });

  describe("Token Payload Validation", () => {
    it("should include required fields in access token payload", async () => {
      const userId = "user-123";
      const role = "admin";

      const token = await tokenService.generateAccessToken(userId, role);
      const payload = await tokenService.verifyAccessToken(token);

      expect(payload).toBeDefined();
      expect(payload?.userId).toBe(userId);
      expect(payload?.role).toBe(role);
      expect(payload).toHaveProperty("iat"); // Issued at
      expect(payload).toHaveProperty("exp"); // Expires at
    });

    it("should include required fields in refresh token payload", async () => {
      const userId = "user-123";

      const token = await tokenService.generateRefreshToken(userId);
      const payload = await tokenService.verifyRefreshToken(token);

      expect(payload).toBeDefined();
      expect(payload?.userId).toBe(userId);
      expect(payload).toHaveProperty("tokenId"); // Unique token identifier
      expect(payload).toHaveProperty("iat"); // Issued at
      expect(payload).toHaveProperty("exp"); // Expires at
    });
  });

  describe("Performance", () => {
    it("should generate tokens quickly", async () => {
      const userId = "user-123";
      const role = "user";

      // Measure access token generation
      const accessStart = Date.now();
      const accessToken = await tokenService.generateAccessToken(userId, role);
      const accessEnd = Date.now();

      expect(accessEnd - accessStart).toBeLessThan(20);

      // Measure refresh token generation
      const refreshStart = Date.now();
      const refreshToken = await tokenService.generateRefreshToken(userId);
      const refreshEnd = Date.now();

      expect(refreshEnd - refreshStart).toBeLessThan(20);

      // Verify tokens are valid
      expect(await tokenService.verifyAccessToken(accessToken)).toBeDefined();
      expect(await tokenService.verifyRefreshToken(refreshToken)).toBeDefined();
    });

    it("should verify tokens quickly", async () => {
      const userId = "user-123";
      const role = "user";

      const token = await tokenService.generateAccessToken(userId, role);

      // Measure verification performance
      const start = Date.now();
      const payload = await tokenService.verifyAccessToken(token);
      const end = Date.now();

      expect(end - start).toBeLessThan(5);
      expect(payload).toBeDefined();
      expect(payload?.userId).toBe(userId);
    });
  });
});
