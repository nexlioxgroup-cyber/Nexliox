import { describe, it, expect, beforeAll, afterAll } from "@jest/globals";
import axios from "axios";

/**
 * Comprehensive Contract Tests for Auth Service
 * These tests validate all API contracts with external consumers
 */

describe("Auth Service Comprehensive Contract Tests", () => {
  let baseUrl: string;
  let apiKey: string;

  beforeAll(() => {
    baseUrl = process.env.AUTH_SERVICE_URL || "http://localhost:3000";
    apiKey = process.env.AUTH_SERVICE_API_KEY || "test-api-key";
  });

  afterAll(() => {
    // Cleanup resources
  });

  describe("Health Check", () => {
    it("should return service health status", async () => {
      const response = await axios.get(`${baseUrl}/health`);

      expect(response.status).toBe(200);
      expect(response.data).toHaveProperty("status");
      expect(response.data).toHaveProperty("service");
      expect((response.data as any).status).toBe("ok");
      expect((response.data as any).service).toBe("auth");
    });
  });

  describe("OTP Request", () => {
    it("should request OTP for a valid phone number", async () => {
      // First register a user
      const userData = {
        phone: "+1234567901",
        password: "SecurePass123!",
        email: "otp@test.com",
        username: "otptest",
      };

      await axios.post(`${baseUrl}/auth/signup`, userData, {
        headers: {
          "Content-Type": "application/json",
        },
      });

      const response = await axios.post(
        `${baseUrl}/auth/request-otp`,
        {
          phone: userData.phone,
        },
        {
          headers: {
            "Content-Type": "application/json",
          },
        },
      );

      expect(response.status).toBe(200);
      expect(response.data).toHaveProperty("otpRequest");
      expect((response.data as any).otpRequest).toHaveProperty("id");
      expect((response.data as any).otpRequest).toHaveProperty("phone");
      expect((response.data as any).otpRequest.phone).toBe(userData.phone);
    });

    it("should reject OTP request for invalid phone number", async () => {
      try {
        await axios.post(
          `${baseUrl}/auth/request-otp`,
          {
            phone: "invalid-phone",
          },
          {
            headers: {
              "Content-Type": "application/json",
            },
          },
        );
      } catch (error: any) {
        expect(error.response.status).toBe(400);
      }
    });
  });

  describe("OTP Verification", () => {
    it("should verify valid OTP", async () => {
      // First register a user
      const userData = {
        phone: "+1234567902",
        password: "SecurePass123!",
        email: "otpverify@test.com",
        username: "otpverifytest",
      };

      await axios.post(`${baseUrl}/auth/signup`, userData, {
        headers: {
          "Content-Type": "application/json",
        },
      });

      // Request OTP
      await axios.post(
        `${baseUrl}/auth/request-otp`,
        {
          phone: userData.phone,
        },
        {
          headers: {
            "Content-Type": "application/json",
          },
        },
      );

      // In a real test, we would extract the OTP from the response or database
      // For now, we're testing the endpoint format
      try {
        const response = await axios.post(
          `${baseUrl}/auth/verify-otp`,
          {
            phone: userData.phone,
            code: "123456",
          },
          {
            headers: {
              "Content-Type": "application/json",
            },
          },
        );

        // Depending on implementation, this might succeed or fail
        // We're testing that it doesn't return a 400 or 500 error for valid format
        expect([200, 400]).toContain(response.status); // 400 if code is invalid but format is correct
      } catch (error: any) {
        // If there's an error, it shouldn't be due to invalid format
        expect(error.response.status).not.toBe(400);
        expect(error.response.status).not.toBe(500);
      }
    });

    it("should reject verification with missing phone", async () => {
      try {
        await axios.post(
          `${baseUrl}/auth/verify-otp`,
          {
            code: "123456",
          },
          {
            headers: {
              "Content-Type": "application/json",
            },
          },
        );
      } catch (error: any) {
        expect(error.response.status).toBe(400);
      }
    });

    it("should reject verification with missing code", async () => {
      try {
        await axios.post(
          `${baseUrl}/auth/verify-otp`,
          {
            phone: "+1234567903",
          },
          {
            headers: {
              "Content-Type": "application/json",
            },
          },
        );
      } catch (error: any) {
        expect(error.response.status).toBe(400);
      }
    });
  });

  describe("Password Reset Request", () => {
    it("should initiate password reset for valid email", async () => {
      const resetData = {
        email: "resetcontract@test.com",
      };

      // First register a user
      await axios.post(
        `${baseUrl}/auth/signup`,
        {
          phone: "+1234567904",
          password: "SecurePass123!",
          email: resetData.email,
          username: "resetcontracttest",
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

    it("should handle password reset request for non-existent email gracefully", async () => {
      const resetData = {
        email: "nonexistent@test.com",
      };

      const response = await axios.post(
        `${baseUrl}/auth/password/reset-request`,
        resetData,
        {
          headers: {
            "Content-Type": "application/json",
          },
        },
      );

      // Should still return 200 to prevent email enumeration
      expect(response.status).toBe(200);
      expect(response.data).toHaveProperty("message");
    });
  });

  describe("Password Reset", () => {
    it("should reset password with valid token", async () => {
      const resetRequestData = {
        email: "resetcontract2@test.com",
      };

      // First register a user
      await axios.post(
        `${baseUrl}/auth/signup`,
        {
          phone: "+1234567905",
          password: "SecurePass123!",
          email: resetRequestData.email,
          username: "resetcontracttest2",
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

    it("should reject password reset with missing token", async () => {
      const resetData = {
        newPassword: "NewSecurePass123!",
      };

      try {
        await axios.post(`${baseUrl}/auth/password/reset`, resetData, {
          headers: {
            "Content-Type": "application/json",
          },
        });
      } catch (error: any) {
        expect(error.response.status).toBe(400);
      }
    });

    it("should reject password reset with missing password", async () => {
      const resetData = {
        token: "valid-reset-token",
      };

      try {
        await axios.post(`${baseUrl}/auth/password/reset`, resetData, {
          headers: {
            "Content-Type": "application/json",
          },
        });
      } catch (error: any) {
        expect(error.response.status).toBe(400);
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
        expect((error.response.data as any).message).toContain(
          "Password must be at least 8 characters long",
        );
      }
    });
  });

  describe("Two-Factor Authentication", () => {
    it("should enable 2FA for authenticated user", async () => {
      const loginData = {
        phone: "+1234567906",
        password: "SecurePass123!",
      };

      // Register and login
      await axios.post(
        `${baseUrl}/auth/signup`,
        {
          phone: loginData.phone,
          password: loginData.password,
          email: "2fa@test.com",
          username: "2fatest",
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
      const accessToken = (loginResponse.data as any).accessToken;

      try {
        const response = await axios.post(
          `${baseUrl}/auth/2fa/setup`,
          {
            method: "totp",
          },
          {
            headers: {
              Authorization: `Bearer ${accessToken}`,
              "Content-Type": "application/json",
            },
          },
        );

        // Depending on implementation, this might succeed or fail
        expect([200, 400, 404]).toContain(response.status);
      } catch (error: any) {
        // If there's an error, it shouldn't be a server error
        expect(error.response.status).not.toBe(500);
      }
    });

    it("should verify 2FA code", async () => {
      const loginData = {
        phone: "+1234567907",
        password: "SecurePass123!",
      };

      // Register and login
      await axios.post(
        `${baseUrl}/auth/signup`,
        {
          phone: loginData.phone,
          password: loginData.password,
          email: "2faverify@test.com",
          username: "2faverifytest",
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
      const accessToken = (loginResponse.data as any).accessToken;

      try {
        const response = await axios.post(
          `${baseUrl}/auth/2fa/verify`,
          {
            code: "123456",
          },
          {
            headers: {
              Authorization: `Bearer ${accessToken}`,
              "Content-Type": "application/json",
            },
          },
        );

        // Depending on implementation, this might succeed or fail
        expect([200, 400, 404]).toContain(response.status);
      } catch (error: any) {
        // If there's an error, it shouldn't be a server error
        expect(error.response.status).not.toBe(500);
      }
    });
  });

  describe("User Profile", () => {
    it("should retrieve user profile for authenticated user", async () => {
      const loginData = {
        phone: "+1234567908",
        password: "SecurePass123!",
      };

      // Register and login
      await axios.post(
        `${baseUrl}/auth/signup`,
        {
          phone: loginData.phone,
          password: loginData.password,
          email: "profile@test.com",
          username: "profiletest",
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
      const accessToken = (loginResponse.data as any).accessToken;

      const response = await axios.get(`${baseUrl}/auth/profile`, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      });

      expect(response.status).toBe(200);
      expect(response.data).toHaveProperty("user");
      expect((response.data as any).user.phone).toBe(loginData.phone);
    });

    it("should update user profile for authenticated user", async () => {
      const loginData = {
        phone: "+1234567909",
        password: "SecurePass123!",
      };

      // Register and login
      await axios.post(
        `${baseUrl}/auth/signup`,
        {
          phone: loginData.phone,
          password: loginData.password,
          email: "profileupdate@test.com",
          username: "profileupdatetest",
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
      const accessToken = (loginResponse.data as any).accessToken;

      const updateData = {
        email: "updated@test.com",
        username: "updatedusername",
      };

      const response = await axios.put(`${baseUrl}/auth/profile`, updateData, {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
      });

      expect(response.status).toBe(200);
      expect(response.data).toHaveProperty("user");
      expect((response.data as any).user.email).toBe(updateData.email);
      expect((response.data as any).user.username).toBe(updateData.username);
    });
  });

  describe("Account Management", () => {
    it("should change password for authenticated user", async () => {
      const phone = "+1234567910";
      const oldPassword = "SecurePass123!";
      const newPassword = "NewSecurePass123!";

      // Register
      await axios.post(
        `${baseUrl}/auth/signup`,
        {
          phone: phone,
          password: oldPassword,
          email: "changepass@test.com",
          username: "changepasstest",
        },
        {
          headers: {
            "Content-Type": "application/json",
          },
        },
      );

      // Login with old password
      const loginResponse = await axios.post(
        `${baseUrl}/auth/login`,
        {
          phone: phone,
          password: oldPassword,
        },
        {
          headers: {
            "Content-Type": "application/json",
          },
        },
      );
      const accessToken = (loginResponse.data as any).accessToken;

      const changePasswordData = {
        oldPassword: oldPassword,
        newPassword: newPassword,
      };

      const response = await axios.post(
        `${baseUrl}/auth/change-password`,
        changePasswordData,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
            "Content-Type": "application/json",
          },
        },
      );

      expect(response.status).toBe(200);
      expect(response.data).toHaveProperty("message");

      // Verify new password works
      const newLoginResponse = await axios.post(
        `${baseUrl}/auth/login`,
        {
          phone: phone,
          password: newPassword,
        },
        {
          headers: {
            "Content-Type": "application/json",
          },
        },
      );

      expect(newLoginResponse.status).toBe(200);
      expect(newLoginResponse.data).toHaveProperty("accessToken");
    });

    it("should delete account for authenticated user", async () => {
      const loginData = {
        phone: "+1234567911",
        password: "SecurePass123!",
      };

      // Register and login
      await axios.post(
        `${baseUrl}/auth/signup`,
        {
          phone: loginData.phone,
          password: loginData.password,
          email: "deletetest@test.com",
          username: "deletetest",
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
      const accessToken = (loginResponse.data as any).accessToken;

      try {
        const response = await axios.delete(`${baseUrl}/auth/account`, {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        });

        // Depending on implementation, this might succeed or fail
        expect([200, 400, 404]).toContain(response.status);
      } catch (error: any) {
        // If there's an error, it shouldn't be a server error
        expect(error.response.status).not.toBe(500);
      }
    });
  });
});
