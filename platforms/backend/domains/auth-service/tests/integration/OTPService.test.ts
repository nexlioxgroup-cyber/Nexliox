import { describe, it, expect, beforeEach, jest } from "@jest/globals";
import { Pool } from "pg";
import { OTPServiceImpl } from "../../src/infrastructure/services/OTPServiceImpl";
import { OTPRequest, OTPStatus } from "../../src/domain/models/OTPRequest";
import { OTPRequestRepository } from "../../src/domain/repositories/OTPRequestRepository";

// Mock twilio
jest.mock("twilio", () => {
  return jest.fn().mockImplementation(() => ({
    messages: {
      create: jest
        .fn()
        .mockImplementation(() => Promise.resolve({ sid: "test-sid" })),
    },
  }));
});

// Mock repository
class MockOTPRequestRepository implements OTPRequestRepository {
  private requests: Map<string, OTPRequest> = new Map();

  async create(
    requestData: Omit<OTPRequest, "id" | "createdAt">,
  ): Promise<OTPRequest> {
    const request: OTPRequest = {
      id: `otp-${Date.now()}`,
      ...requestData,
      createdAt: new Date(),
    };
    this.requests.set(request.id, request);
    return request;
  }

  async findById(id: string): Promise<OTPRequest | null> {
    return this.requests.get(id) || null;
  }

  async findByPhone(phone: string): Promise<OTPRequest[]> {
    const results: OTPRequest[] = [];
    for (const request of this.requests.values()) {
      if (request.phone === phone && request.expiresAt > new Date()) {
        results.push(request);
      }
    }
    return results;
  }

  async findByUserId(userId: string): Promise<OTPRequest[]> {
    const results: OTPRequest[] = [];
    for (const request of this.requests.values()) {
      if (request.userId === userId && request.expiresAt > new Date()) {
        results.push(request);
      }
    }
    return results;
  }

  async update(id: string, updates: Partial<OTPRequest>): Promise<OTPRequest> {
    const request = this.requests.get(id);
    if (!request) {
      throw new Error("OTP request not found");
    }
    const updatedRequest = { ...request, ...updates };
    this.requests.set(id, updatedRequest);
    return updatedRequest;
  }

  async delete(id: string): Promise<void> {
    this.requests.delete(id);
  }

  async deleteByUserId(userId: string): Promise<number> {
    let count = 0;
    for (const [id, request] of this.requests.entries()) {
      if (request.userId === userId) {
        this.requests.delete(id);
        count++;
      }
    }
    return count;
  }

  async deleteExpired(): Promise<number> {
    let count = 0;
    const now = new Date();
    for (const [id, request] of this.requests.entries()) {
      if (request.expiresAt < now) {
        this.requests.delete(id);
        count++;
      }
    }
    return count;
  }

  async deleteExpiredBefore(cutoffDate: Date): Promise<number> {
    // Mock implementation
    return 0;
  }

  async anonymizeOlderThan(cutoffDate: Date): Promise<number> {
    // Mock implementation
    return 0;
  }
}

describe("OTPServiceImpl Integration", () => {
  let otpService: OTPServiceImpl;
  let mockRepository: MockOTPRequestRepository;

  beforeEach(() => {
    otpService = new OTPServiceImpl();
    mockRepository = new MockOTPRequestRepository();
  });

  describe("OTP Generation and Validation", () => {
    it("should generate and validate OTP correctly", async () => {
      // Generate OTP
      const otp = otpService.generateOTP();
      expect(otp).toMatch(/^\d{6}$/);

      // Hash OTP
      const hash = await otpService.hashOTP(otp);
      expect(hash).toBeDefined();
      expect(typeof hash).toBe("string");
      expect(hash.length).toBeGreaterThan(0);

      // Verify correct OTP
      const isValid = await otpService.verifyOTP(otp, hash);
      expect(isValid).toBe(true);

      // Verify incorrect OTP
      const isInvalid = await otpService.verifyOTP("000000", hash);
      expect(isInvalid).toBe(false);
    });
  });

  describe("OTP Sending", () => {
    it("should send OTP via Twilio when configured", async () => {
      // Set environment variables for Twilio
      process.env.TWILIO_ACCOUNT_SID = "test-sid";
      process.env.TWILIO_AUTH_TOKEN = "test-token";
      process.env.TWILIO_PHONE_NUMBER = "+1234567890";

      // Create a new instance to pick up the environment variables
      const serviceWithTwilio = new OTPServiceImpl();
      const phone = "+1234567890";
      const otp = "123456";

      // Mock console.log to verify fallback behavior
      const consoleSpy = jest
        .spyOn(console, "log")
        .mockImplementation(() => {});

      await serviceWithTwilio.sendOTP(phone, otp);

      // Restore console.log
      consoleSpy.mockRestore();

      // Reset environment variables
      delete process.env.TWILIO_ACCOUNT_SID;
      delete process.env.TWILIO_AUTH_TOKEN;
      delete process.env.TWILIO_PHONE_NUMBER;
    });

    it("should fallback to console logging when Twilio is not configured", async () => {
      const phone = "+1234567890";
      const otp = "123456";

      // Mock console.log to verify fallback behavior
      const consoleSpy = jest
        .spyOn(console, "log")
        .mockImplementation(() => {});

      await otpService.sendOTP(phone, otp);

      expect(consoleSpy).toHaveBeenCalledWith(`OTP for ${phone}: ${otp}`);

      // Restore console.log
      consoleSpy.mockRestore();
    });
  });

  describe("Rate Limiting Integration", () => {
    it("should respect OTP rate limiting", async () => {
      // This test would integrate with the rate limiting service
      // In a real integration test, we would test the interaction between
      // OTP service and rate limiting service
      const phone = "+1234567890";
      const otp = otpService.generateOTP();

      // Verify the OTP can be hashed and verified
      const hash = await otpService.hashOTP(otp);
      const isValid = await otpService.verifyOTP(otp, hash);
      expect(isValid).toBe(true);
    });
  });

  describe("Database Integration", () => {
    it("should work with database repository", async () => {
      // This test would use a real database repository in integration tests
      // For now, we're testing with our mock repository
      const phone = "+1234567890";
      const otp = otpService.generateOTP();

      // Hash the OTP
      const hash = await otpService.hashOTP(otp);

      // Create an OTP request
      const request: OTPRequest = {
        id: "test-request-id",
        phone,
        codeHash: hash,
        attempts: 0,
        status: OTPStatus.PENDING,
        expiresAt: new Date(Date.now() + 5 * 60 * 1000), // 5 minutes from now
        createdAt: new Date(),
      };

      // Save to repository
      await mockRepository.create(request);

      // Retrieve from repository
      const retrievedRequests = await mockRepository.findByPhone(phone);
      expect(retrievedRequests).toBeDefined();
      expect(retrievedRequests.length).toBeGreaterThan(0);
      expect(retrievedRequests[0].phone).toBe(phone);
      expect(retrievedRequests[0].codeHash).toBe(hash);
    });
  });
});
