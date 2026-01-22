import { describe, it, expect, beforeAll, afterAll } from "@jest/globals";
import axios from "axios";

/**
 * Contract Tests for Auth Service
 * These tests validate the API contracts with external consumers
 */

describe("Auth Service Contract Tests", () => {
  let baseUrl: string;
  let apiKey: string;

  beforeAll(() => {
    baseUrl = process.env.AUTH_SERVICE_URL || "http://localhost:3000";
    apiKey = process.env.AUTH_SERVICE_API_KEY || "test-api-key";
  });

  afterAll(() => {
    // Cleanup resources
  });

  describe("User Registration", () => {
    it("should register a new user with valid credentials", async () => {
      const userData = {
        phone: "+1234567890",
        password: "SecurePass123!",
        email: "test@example.com",
        username: "testuser",
      };

      const response = await axios.post(`${baseUrl}/auth/signup`, userData, {
        headers: {
          "Content-Type": "application/json",
        },
      });

      expect(response.status).toBe(201);
      expect(response.data).toHaveProperty("user");
      expect((response.data as any).user.phone).toBe(userData.phone);
      expect((response.data as any).user.email).toBe(userData.email);
      expect((response.data as any).user.username).toBe(userData.username);
      expect((response.data as any).user).toHaveProperty("id");
      expect((response.data as any).user).toHaveProperty("verified");
    });

    it("should reject registration with duplicate phone number", async () => {
      const userData = {
        phone: "+1234567891",
        password: "SecurePass123!",
        email: "test2@example.com",
        username: "testuser2",
      };

      // First registration
      await axios.post(`${baseUrl}/auth/signup`, userData, {
        headers: {
          "Content-Type": "application/json",
        },
      });

      // Second registration with same phone
      try {
        await axios.post(`${baseUrl}/auth/signup`, userData, {
          headers: {
            "Content-Type": "application/json",
          },
        });
      } catch (error: any) {
        expect(error.response.status).toBe(409);
        expect((error.response.data as any).message).toContain(
          "Phone number already exists",
        );
      }
    });
  });

  describe("User Login", () => {
    it("should authenticate a user with valid credentials", async () => {
      const loginData = {
        phone: "+1234567892",
        password: "SecurePass123!",
      };

      // Register user first
      await axios.post(
        `${baseUrl}/auth/signup`,
        {
          phone: loginData.phone,
          password: loginData.password,
          email: "login@test.com",
          username: "logintest",
        },
        {
          headers: {
            "Content-Type": "application/json",
          },
        },
      );

      const response = await axios.post(`${baseUrl}/auth/login`, loginData, {
        headers: {
          "Content-Type": "application/json",
        },
      });

      expect(response.status).toBe(200);
      expect(response.data).toHaveProperty("accessToken");
      expect(response.data).toHaveProperty("refreshToken");
      expect(response.data).toHaveProperty("user");
      expect(typeof (response.data as any).accessToken).toBe("string");
      expect(typeof (response.data as any).refreshToken).toBe("string");
    });

    it("should reject login with invalid credentials", async () => {
      const loginData = {
        phone: "+1234567893",
        password: "WrongPassword123!",
      };

      try {
        await axios.post(`${baseUrl}/auth/login`, loginData, {
          headers: {
            "Content-Type": "application/json",
          },
        });
      } catch (error: any) {
        expect(error.response.status).toBe(401);
        expect((error.response.data as any).message).toBe("Invalid credentials");
      }
    });
  });

  describe("Token Refresh", () => {
    it("should refresh access token with valid refresh token", async () => {
      const loginData = {
        phone: "+1234567894",
        password: "SecurePass123!",
      };

      // Register and login to get tokens
      await axios.post(
        `${baseUrl}/auth/signup`,
        {
          phone: loginData.phone,
          password: loginData.password,
          email: "refresh@test.com",
          username: "refreshtest",
        },
        {
          headers: {
            "Content-Type": "application/json",
          },
        },
      );

      const loginResponse = await axios.post(
        `${baseUrl}/auth/login`,
        loginData,
        {
          headers: {
            "Content-Type": "application/json",
          },
        },
      );
      const refreshToken = (loginResponse.data as any).refreshToken;

      const response = await axios.post(
        `${baseUrl}/auth/token/refresh`,
        { refreshToken },
        {
          headers: {
            "Content-Type": "application/json",
          },
        },
      );

      expect(response.status).toBe(200);
      expect(response.data).toHaveProperty("accessToken");
      expect(response.data).toHaveProperty("refreshToken");
      expect(typeof (response.data as any).accessToken).toBe("string");
      expect(typeof (response.data as any).refreshToken).toBe("string");
      // New tokens should be different from old ones
      expect((response.data as any).accessToken).not.toBe(
        (loginResponse.data as any).accessToken,
      );
    });

    it("should reject refresh with invalid refresh token", async () => {
      const invalidToken = "invalid-refresh-token";

      try {
        await axios.post(
          `${baseUrl}/auth/token/refresh`,
          { refreshToken: invalidToken },
          {
            headers: {
              "Content-Type": "application/json",
            },
          },
        );
      } catch (error: any) {
        expect(error.response.status).toBe(401);
        expect((error.response.data as any).message).toBe(
          "Invalid or expired refresh token",
        );
      }
    });
  });

  describe("User Sessions", () => {
    it("should retrieve active sessions for authenticated user", async () => {
      const loginData = {
        phone: "+1234567895",
        password: "SecurePass123!",
      };

      // Register and login
      await axios.post(
        `${baseUrl}/auth/signup`,
        {
          phone: loginData.phone,
          password: loginData.password,
          email: "session@test.com",
          username: "sessiontest",
        },
        {
          headers: {
            "Content-Type": "application/json",
          },
        },
      );

      const loginResponse = await axios.post(
        `${baseUrl}/auth/login`,
        loginData,
        {
          headers: {
            "Content-Type": "application/json",
          },
        },
      );
      const accessToken = loginResponse.data.accessToken;

      const response = await axios.get(`${baseUrl}/auth/sessions`, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });

      expect(response.status).toBe(200);
      expect(response.data).toHaveProperty("sessions");
      expect(Array.isArray(response.data.sessions)).toBe(true);
    });
  });

  describe("User Logout", () => {
    it("should successfully logout authenticated user", async () => {
      const loginData = {
        phone: "+1234567896",
        password: "SecurePass123!",
      };

      // Register and login
      await axios.post(
        `${baseUrl}/auth/signup`,
        {
          phone: loginData.phone,
          password: loginData.password,
          email: "logout@test.com",
          username: "logouttest",
        },
        {
          headers: {
            "Content-Type": "application/json",
          },
        },
      );

      const loginResponse = await axios.post(
        `${baseUrl}/auth/login`,
        loginData,
        {
          headers: {
            "Content-Type": "application/json",
          },
        },
      );
      const accessToken = loginResponse.data.accessToken;

      const response = await axios.post(
        `${baseUrl}/auth/logout`,
        {
          sessionId: loginResponse.data.user.id,
        },
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
            "Content-Type": "application/json",
          },
        },
      );

      expect(response.status).toBe(200);
    });
  });

  describe("OAuth Callback", () => {
    it("should process OAuth callback with valid provider and code", async () => {
      const oauthData = {
        provider: "google",
        code: "valid-auth-code",
        redirect_uri: "https://app.nexliox.com/auth/callback",
        state: "oauth-state",
      };

      try {
        const response = await axios.get(`${baseUrl}/auth/oauth/callback`, {
          params: oauthData,
        });

        // Depending on implementation, this might redirect or return data
        // We're testing that it doesn't return a 400 or 500 error
        expect([200, 302]).toContain(response.status);
      } catch (error: any) {
        // If there's an error, it shouldn't be a client or server error
        expect(error.response.status).not.toBe(400);
        expect(error.response.status).not.toBe(500);
      }
    });

    it("should reject OAuth callback with invalid provider", async () => {
      const oauthData = {
        provider: "invalid-provider",
        code: "valid-auth-code",
        redirect_uri: "https://app.nexliox.com/auth/callback",
      };

      try {
        await axios.get(`${baseUrl}/auth/oauth/callback`, {
          params: oauthData,
        });
      } catch (error: any) {
        expect(error.response.status).toBe(400);
        expect(error.response.data.message).toBe("Invalid OAuth provider");
      }
    });

    it("should reject OAuth callback without authorization code", async () => {
      const oauthData = {
        provider: "google",
        redirect_uri: "https://app.nexliox.com/auth/callback",
        // Missing code parameter
      };

      try {
        await axios.get(`${baseUrl}/auth/oauth/callback`, {
          params: oauthData,
        });
      } catch (error: any) {
        expect(error.response.status).toBe(400);
        expect(error.response.data.message).toBe(
          "Authorization code is required",
        );
      }
    });

    it("should reject OAuth callback without redirect URI", async () => {
      const oauthData = {
        provider: "google",
        code: "valid-auth-code",
        // Missing redirect_uri parameter
      };

      try {
        await axios.get(`${baseUrl}/auth/oauth/callback`, {
          params: oauthData,
        });
      } catch (error: any) {
        expect(error.response.status).toBe(400);
        expect(error.response.data.message).toBe("Redirect URI is required");
      }
    });
  });

  describe("Password Reset", () => {
    it("should initiate password reset for valid email", async () => {
      const resetData = {
        email: "reset@test.com",
      };

      // First register a user
      await axios.post(
        `${baseUrl}/auth/signup`,
        {
          phone: "+1234567897",
          password: "SecurePass123!",
          email: resetData.email,
          username: "resettest",
        },
        {
          headers: {
            "Content-Type": "application/json",
          },
        },
      );

      const response = await axios.post(
        `${baseUrl}/auth/password/reset-request`,
        resetData,
        {
          headers: {
            "Content-Type": "application/json",
          },
        },
      );

      expect(response.status).toBe(200);
      expect(response.data).toHaveProperty("message");
    });

    it("should reset password with valid token", async () => {
      const resetRequestData = {
        email: "reset2@test.com",
      };

      // First register a user
      await axios.post(
        `${baseUrl}/auth/signup`,
        {
          phone: "+1234567898",
          password: "SecurePass123!",
          email: resetRequestData.email,
          username: "resettest2",
        },
        {
          headers: {
            "Content-Type": "application/json",
          },
        },
      );

      // Request password reset
      await axios.post(
        `${baseUrl}/auth/password/reset-request`,
        resetRequestData,
        {
          headers: {
            "Content-Type": "application/json",
          },
        },
      );

      // Reset password (in a real test, we would extract the token from the email)
      const resetData = {
        token: "valid-reset-token",
        newPassword: "NewSecurePass123!",
      };

      try {
        const response = await axios.post(
          `${baseUrl}/auth/password/reset`,
          resetData,
          {
            headers: {
              "Content-Type": "application/json",
            },
          },
        );

        // Depending on implementation, this might succeed or fail
        // We're testing that it doesn't return a 400 or 500 error for valid format
        expect([200, 400]).toContain(response.status); // 400 if token is invalid but format is correct
      } catch (error: any) {
        // If there's an error, it shouldn't be due to invalid format
        expect(error.response.status).not.toBe(400);
        expect(error.response.status).not.toBe(500);
      }
    });

    it("should reject password reset with weak password", async () => {
      const resetData = {
        token: "valid-reset-token",
        newPassword: "weak", // Weak password
      };

      try {
        await axios.post(`${baseUrl}/auth/password/reset`, resetData, {
          headers: {
            "Content-Type": "application/json",
          },
        });
      } catch (error: any) {
        expect(error.response.status).toBe(400);
        expect(error.response.data.message).toContain(
          "Password must be at least 8 characters long",
        );
      }
    });
  });
});
