import { hash, verify } from "argon2";
import { v4 as uuidv4 } from "uuid";
import twilio from "twilio";
import { OTPService } from "../../application/services/OTPService";
import { SecretsResolver } from "../../../config/secrets";

export class OTPServiceImpl implements OTPService {
  private readonly OTP_LENGTH = 6;
  private readonly TWILIO_PHONE_NUMBER = process.env.TWILIO_PHONE_NUMBER || "";

  private twilioClient: any;

  constructor() {
    // Initialize Twilio client asynchronously in a separate method
  }

  async initialize(): Promise<void> {
    // Resolve Twilio credentials from Vault/KMS
    const accountSidRef = process.env.NEXLIOX_AUTH_TWILIO_ACCOUNT_SID_REF;
    const authTokenRef = process.env.NEXLIOX_AUTH_TWILIO_AUTH_TOKEN_REF;

    let accountSid = process.env.TWILIO_ACCOUNT_SID || "";
    let authToken = process.env.TWILIO_AUTH_TOKEN || "";

    if (accountSidRef) {
      accountSid = await SecretsResolver.resolveSecret(accountSidRef);
    }

    if (authTokenRef) {
      authToken = await SecretsResolver.resolveSecret(authTokenRef);
    }

    if (accountSid && authToken) {
      this.twilioClient = twilio(accountSid, authToken);
    }
  }

  generateOTP(): string {
    // Generate a random 6-digit OTP
    return Math.floor(100000 + Math.random() * 900000).toString();
  }

  async hashOTP(code: string): Promise<string> {
    return await hash(code);
  }

  async verifyOTP(code: string, hash: string): Promise<boolean> {
    return await verify(hash, code);
  }

  async sendOTP(phone: string, code: string): Promise<void> {
    // In production, this would send an SMS via Twilio or similar service
    if (this.twilioClient) {
      try {
        await this.twilioClient.messages.create({
          body: `Your Nexliox verification code is: ${code}`,
          from: this.TWILIO_PHONE_NUMBER,
          to: phone,
        });
      } catch (error) {
        console.error("Failed to send OTP via Twilio:", error);
        // Fallback to console in development
        console.log(`OTP for ${phone}: ${code}`);
      }
    } else {
      // Development fallback
      console.log(`OTP for ${phone}: ${code}`);
    }
  }
}
