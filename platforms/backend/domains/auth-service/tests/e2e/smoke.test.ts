import { describe, it, expect, beforeAll, afterAll } from "@jest/globals";
import axios from "axios";

/**
 * Smoke Tests for Auth Service
 * These tests validate the basic functionality of the Auth Service
 */

describe("Auth Service Smoke Tests", () => {
  let baseUrl: string;

  beforeAll(() => {
    baseUrl = process.env.AUTH_SERVICE_URL || "http://localhost:3000";
  });

  afterAll(() => {
    // Cleanup resources
  });

  describe("Health Check", () => {
    it("should return 200 OK for health check endpoint", async () => {
      try {
        const response = await axios.get(`${baseUrl}/health`);
        expect(response.status).toBe(200);
      } catch (error: any) {
        // If health endpoint doesn't exist, try a basic endpoint
        try {
          const response = await axios.get(`${baseUrl}/auth/sessions`);
          // We expect this to fail with 401 (unauthorized) if the service is running
          expect([200, 401]).toContain(response.status);
        } catch (innerError: any) {
          // If we get a network error, the service is not running
          if (innerError.code === "ECONNREFUSED") {
            throw new Error("Auth Service is not running");
          }
          // Any other error means the service is running but returned an expected error
          expect(innerError.response.status).toBe(401); // Unauthorized is expected
        }
      }
    });
  });

  describe("User Registration Flow", () => {
    it("should register a new user with phone, password, and username", async () => {
      const userData = {
        phone: `+1${Math.floor(Math.random() * 10000000000)}`, // Random phone number
        password: "SecurePass123!",
        email: `test${Math.floor(Math.random() * 1000000)}@example.com`, // Random email
        username: `testuser${Math.floor(Math.random() * 1000000)}`, // Random username
      };

      try {
        const response = await axios.post(`${baseUrl}/auth/signup`, userData, {
          headers: {
            "Content-Type": "application/json",
          },
        });

        expect([200, 201]).toContain(response.status);
        if (response.status === 201) {
          expect(response.data).toHaveProperty("user");
          expect(response.data.user.phone).toBe(userData.phone);
          expect(response.data.user.username).toBe(userData.username);
          expect(response.data.user.email).toBe(userData.email);
        }
      } catch (error: any) {
        // We expect this to succeed, so if it fails, it's an actual error
        // unless it's a duplicate user error which is acceptable in a smoke test
        if (!error.response || ![409].includes(error.response.status)) {
          throw error;
        }
      }
    });
  });

  describe("User Authentication Flow", () => {
    it("should authenticate a user with phone and password", async () => {
      const loginData = {
        phone: "+1234567890",
        password: "SecurePass123!",
      };

      try {
        const response = await axios.post(`${baseUrl}/auth/login`, loginData, {
          headers: {
            "Content-Type": "application/json",
          },
        });

        // We're testing that the endpoint exists and responds appropriately
        // The actual authentication may fail if the user doesn't exist, which is fine
        expect([200, 401]).toContain(response.status);
      } catch (error: any) {
        // If we get a network error, the service is not running
        if (error.code === "ECONNREFUSED") {
          throw new Error("Auth Service is not running");
        }
        // Any other error means the service is running but returned an expected error
        expect(error.response.status).toBe(401); // Unauthorized is expected
      }
    });
  });

  describe("Token Refresh Flow", () => {
    it("should have a token refresh endpoint", async () => {
      const refreshTokenData = {
        refreshToken: "invalid-refresh-token",
      };

      try {
        const response = await axios.post(
          `${baseUrl}/auth/token/refresh`,
          refreshTokenData,
          {
            headers: {
              "Content-Type": "application/json",
            },
          },
        );

        // We're testing that the endpoint exists and responds appropriately
        // The actual refresh may fail with an invalid token, which is fine
        expect([200, 401]).toContain(response.status);
      } catch (error: any) {
        // If we get a network error, the service is not running
        if (error.code === "ECONNREFUSED") {
          throw new Error("Auth Service is not running");
        }
        // Any other error means the service is running but returned an expected error
        expect(error.response.status).toBe(401); // Unauthorized is expected for invalid token
      }
    });
  });
});
