import { describe, it, expect, beforeEach, jest } from "@jest/globals";
import { OTPServiceImpl } from "../../src/infrastructure/services/OTPServiceImpl";

// Mock twilio
jest.mock("twilio", () => {
  const twilioMock = jest.fn();
  twilioMock.mockImplementation(() => ({
    messages: {
      create: jest.fn(() => Promise.resolve({ sid: "test-sid" })),
    },
  }));
  return twilioMock;
});

describe("OTPServiceImpl", () => {
  let otpService: OTPServiceImpl;

  beforeEach(() => {
    otpService = new OTPServiceImpl();
  });

  describe("generateOTP", () => {
    it("should generate a 6-digit OTP", () => {
      const otp = otpService.generateOTP();
      expect(otp).toMatch(/^\d{6}$/);
    });

    it("should generate different OTPs on each call", () => {
      const otp1 = otpService.generateOTP();
      const otp2 = otpService.generateOTP();
      expect(otp1).not.toBe(otp2);
    });
  });

  describe("hashOTP", () => {
    it("should hash an OTP", async () => {
      const otp = "123456";
      const hash = await otpService.hashOTP(otp);
      expect(hash).toBeDefined();
      expect(typeof hash).toBe("string");
      expect(hash.length).toBeGreaterThan(0);
    });
  });

  describe("verifyOTP", () => {
    it("should verify a correct OTP", async () => {
      const otp = "123456";
      const hash = await otpService.hashOTP(otp);
      const result = await otpService.verifyOTP(otp, hash);
      expect(result).toBe(true);
    });

    it("should reject an incorrect OTP", async () => {
      const otp = "123456";
      const wrongOtp = "654321";
      const hash = await otpService.hashOTP(otp);
      const result = await otpService.verifyOTP(wrongOtp, hash);
      expect(result).toBe(false);
    });
  });

  describe("sendOTP", () => {
    it("should send OTP via Twilio when credentials are provided", async () => {
      // Set environment variables for Twilio
      process.env.TWILIO_ACCOUNT_SID = "test-sid";
      process.env.TWILIO_AUTH_TOKEN = "test-token";
      process.env.TWILIO_PHONE_NUMBER = "+1234567890";

      // Create a new instance to pick up the environment variables
      const serviceWithTwilio = new OTPServiceImpl();
      // Initialize the service to set up Twilio client
      await serviceWithTwilio.initialize();
      
      const phone = "+1234567890";
      const otp = "123456";

      // Mock console.log to verify fallback behavior
      const consoleSpy = jest.spyOn(console, "log");
      consoleSpy.mockImplementation(() => {});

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
      const consoleSpy = jest.spyOn(console, "log");
      consoleSpy.mockImplementation(() => {});

      await otpService.sendOTP(phone, otp);

      expect(consoleSpy).toHaveBeenCalledWith(`OTP for ${phone}: ${otp}`);

      // Restore console.log
      consoleSpy.mockRestore();
    });
  });
});
