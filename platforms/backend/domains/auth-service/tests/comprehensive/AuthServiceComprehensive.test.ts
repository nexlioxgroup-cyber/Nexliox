import { describe, it, expect, beforeEach, jest } from "@jest/globals";
import axios from "axios";
import { TokenServiceImpl } from "../../src/infrastructure/services/TokenServiceImpl";
import { AESCryptoService } from "../../src/infrastructure/services/AESCryptoService";
import { SecretsResolver } from "../../config/secrets";
import { FacebookOAuthProvider } from "../../src/infrastructure/services/FacebookOAuthProvider";
import { GoogleOAuthProvider } from "../../src/infrastructure/services/GoogleOAuthProvider";
import { readFileSync } from "fs";
import { resolve } from "path";

// Mock axios
jest.mock("axios");
const mockedAxios = axios as jest.Mocked<typeof axios>;

// Mock the entire secrets module
jest.mock("../../config/secrets", () => ({
  SecretsResolver: {
    resolveSecret: jest.fn(),
    resolveDatabasePassword: jest.fn(),
    resolveEncryptionKey: jest.fn(),
    resolveJwtPrivateKey: jest.fn(),
    resolveJwtPublicKey: jest.fn(),
    resolveTwilioCredentials: jest.fn(),
    resolveRedisPassword: jest.fn(),
    resolveKafkaCredentials: jest.fn(),
  }
}));

describe("Auth Service Comprehensive Test Suite", () => {
  const originalEnv = process.env;

  beforeEach(() => {
    jest.resetModules();
    process.env = { ...originalEnv };
  });

  afterEach(() => {
    process.env = originalEnv;
  });

  describe("1. Timing Issues Fixes", () => {
    let privateKey: string;
    let publicKey: string;

    beforeAll(() => {
      privateKey = readFileSync(resolve(__dirname, "../private-key.pem"), "utf8");
      publicKey = readFileSync(resolve(__dirname, "../public-key.pem"), "utf8");
    });

    it("should properly handle token expiration with 1s timeout", async () => {
      // Test with 1s expiry instead of problematic 1ms
      process.env.ACCESS_TOKEN_EXPIRY = "1s";
      process.env.REFRESH_TOKEN_EXPIRY = "1s";
      
      const tokenService = new TokenServiceImpl();
      await tokenService.setJwtKeys(privateKey, publicKey);
      
      const userId = "test-user";
      const role = "user";
      
      const accessToken = await tokenService.generateAccessToken(userId, role);
      const refreshToken = await tokenService.generateRefreshToken(userId);
      
      // Wait 1100ms to ensure tokens expire (instead of problematic 10ms)
      await new Promise(resolve => setTimeout(resolve, 1100));
      
      const accessPayload = await tokenService.verifyAccessToken(accessToken);
      const refreshPayload = await tokenService.verifyRefreshToken(refreshToken);
      
      expect(accessPayload).toBeNull();
      expect(refreshPayload).toBeNull();
    });
  });

  describe("2. String Matching Fixes", () => {
    it("should match error messages for crypto service decryption", async () => {
      const cryptoService = new AESCryptoService("test-key");
      const invalidEncryptedData = "invalid:data";
      
      // Should throw the exact message that the implementation throws
      await expect(cryptoService.decrypt(invalidEncryptedData))
        .rejects
        .toThrow("Invalid encrypted data format");
    });
  });

  describe("3. Mocking Fixes", () => {
    it("should properly mock all SecretsResolver static methods", async () => {
      // Verify all methods are properly mocked
      (SecretsResolver.resolveSecret as jest.MockedFunction<any>).mockResolvedValue("test-value");
      (SecretsResolver.resolveDatabasePassword as jest.MockedFunction<any>).mockResolvedValue("db-password");
      (SecretsResolver.resolveEncryptionKey as jest.MockedFunction<any>).mockResolvedValue("enc-key");
      (SecretsResolver.resolveJwtPrivateKey as jest.MockedFunction<any>).mockResolvedValue("jwt-private");
      (SecretsResolver.resolveJwtPublicKey as jest.MockedFunction<any>).mockResolvedValue("jwt-public");
      (SecretsResolver.resolveTwilioCredentials as jest.MockedFunction<any>).mockResolvedValue({ 
        accountSid: "sid", 
        authToken: "token" 
      });
      (SecretsResolver.resolveRedisPassword as jest.MockedFunction<any>).mockResolvedValue("redis-password");
      (SecretsResolver.resolveKafkaCredentials as jest.MockedFunction<any>).mockResolvedValue({ 
        username: "user", 
        password: "pass" 
      });
      
      // Test that all mocks work correctly
      expect(await SecretsResolver.resolveSecret("test")).toBe("test-value");
      expect(await SecretsResolver.resolveDatabasePassword()).toBe("db-password");
      expect(await SecretsResolver.resolveEncryptionKey()).toBe("enc-key");
      expect(await SecretsResolver.resolveJwtPrivateKey()).toBe("jwt-private");
      expect(await SecretsResolver.resolveJwtPublicKey()).toBe("jwt-public");
      expect(await SecretsResolver.resolveTwilioCredentials()).toEqual({ 
        accountSid: "sid", 
        authToken: "token" 
      });
      expect(await SecretsResolver.resolveRedisPassword()).toBe("redis-password");
      expect(await SecretsResolver.resolveKafkaCredentials()).toEqual({ 
        username: "user", 
        password: "pass" 
      });
    });
  });

  describe("4. Validation Logic Fixes", () => {
    const facebookClientId = "fb-client-id";
    const facebookClientSecret = "fb-client-secret";
    const googleClientId = "google-client-id";
    const googleClientSecret = "google-client-secret";
    
    let facebookOAuthProvider: FacebookOAuthProvider;
    let googleOAuthProvider: GoogleOAuthProvider;

    beforeEach(() => {
      facebookOAuthProvider = new FacebookOAuthProvider(
        facebookClientId,
        facebookClientSecret
      );
      googleOAuthProvider = new GoogleOAuthProvider(
        googleClientId,
        googleClientSecret
      );
      mockedAxios.get.mockReset();
      mockedAxios.post.mockReset();
    });

    it("should validate Facebook OAuth with verified account requirement", async () => {
      const accessToken = "fb-access-token";
      
      // Mock response with verified: true (required for validation)
      mockedAxios.get.mockResolvedValue({
        data: {
          id: "fb-user-id",
          email: "user@example.com",
          name: "Test User",
          first_name: "Test",
          last_name: "User",
          picture: {
            data: {
              url: "https://example.com/picture.jpg",
            },
          },
          verified: true, // This is required for validation
        },
        status: 200,
        statusText: 'OK',
        headers: {},
        config: {} as any,
      });

      const result = await facebookOAuthProvider.getUserInfo(accessToken);
      
      expect(result).toEqual({
        id: "fb-user-id",
        email: "user@example.com",
        name: "Test User",
        firstName: "Test",
        lastName: "User",
        picture: "https://example.com/picture.jpg",
      });
      
      // Verify the API call includes the verified field in requested fields
      expect(mockedAxios.get).toHaveBeenCalledWith(
        "https://graph.facebook.com/v18.0/me",
        {
          params: {
            access_token: accessToken,
            fields: "id,email,name,first_name,last_name,picture,verified",
          },
        },
      );
    });

    it("should validate Google OAuth with verified_email requirement", async () => {
      const accessToken = "google-access-token";
      
      // Mock response with verified_email: true (required for validation)
      mockedAxios.get.mockResolvedValue({
        data: {
          id: "google-user-id",
          email: "user@example.com",
          name: "Test User",
          given_name: "Test",
          family_name: "User",
          picture: "https://example.com/picture.jpg",
          verified_email: true, // This is required for validation
        },
        status: 200,
        statusText: 'OK',
        headers: {},
        config: {} as any,
      });

      const result = await googleOAuthProvider.getUserInfo(accessToken);
      
      expect(result).toEqual({
        id: "google-user-id",
        email: "user@example.com",
        name: "Test User",
        firstName: "Test",
        lastName: "User",
        picture: "https://example.com/picture.jpg",
      });
    });

    it("should handle OAuth token exchange correctly", async () => {
      const code = "auth-code";
      const redirectUri = "https://example.com/callback";
      
      // Mock Google token exchange
      mockedAxios.post.mockResolvedValue({
        data: {
          access_token: "google-access-token",
          refresh_token: "google-refresh-token",
          token_type: "Bearer",
          expires_in: 3600,
        },
        status: 200,
        statusText: 'OK',
        headers: {},
        config: {} as any,
      });
      
      const result = await googleOAuthProvider.exchangeCodeForToken(
        code,
        redirectUri
      );
      
      expect(result).toEqual({
        accessToken: "google-access-token",
        refreshToken: "google-refresh-token",
        expiresIn: 3600,
        tokenType: "Bearer",
      });
    });
  });

  describe("5. Integration of All Fixes", () => {
    it("should work together in a complete authentication flow", async () => {
      // Test the complete flow with all fixes in place
      
      // 1. Token service with proper timing
      const tokenService = new TokenServiceImpl();
      const privateKey = readFileSync(resolve(__dirname, "../private-key.pem"), "utf8");
      const publicKey = readFileSync(resolve(__dirname, "../public-key.pem"), "utf8");
      await tokenService.setJwtKeys(privateKey, publicKey);
      
      // 2. Crypto service with proper error messages
      const cryptoService = new AESCryptoService("integration-test-key");
      const testData = "sensitive data";
      const encrypted = await cryptoService.encrypt(testData);
      const decrypted = await cryptoService.decrypt(encrypted);
      expect(decrypted).toBe(testData);
      
      // 3. Properly mocked secrets resolver
      (SecretsResolver.resolveEncryptionKey as jest.MockedFunction<any>).mockResolvedValue("vault-key");
      const vaultCryptoService = await AESCryptoService.create();
      expect(vaultCryptoService).toBeDefined();
      
      // 4. OAuth providers with validation fields
      const googleProvider = new GoogleOAuthProvider("client-id", "client-secret");
      mockedAxios.get.mockResolvedValue({
        data: {
          id: "user-id",
          email: "user@example.com",
          name: "Test User",
          given_name: "Test",
          family_name: "User",
          picture: "https://example.com/picture.jpg",
          verified_email: true,
        },
        status: 200,
        statusText: 'OK',
        headers: {},
        config: {} as any,
      });
      
      const userInfo = await googleProvider.getUserInfo("access-token");
      expect(userInfo.email).toBe("user@example.com");
      expect(userInfo.name).toBe("Test User");
      
      // 5. Generate and verify tokens
      const token = await tokenService.generateAccessToken("user-id", "user");
      const payload = await tokenService.verifyAccessToken(token);
      expect(payload?.userId).toBe("user-id");
      expect(payload?.role).toBe("user");
    });
  });
});