import { RateLimitService } from "../../application/services/RateLimitService";
import { createClient, RedisClientType } from "redis";

export class RedisRateLimitService implements RateLimitService {
  private redisClient: RedisClientType;
  private readonly OPERATION_LIMITS: { [key: string]: number } = {
    login: 10, // 10 login attempts per hour
    signup: 5, // 5 signup attempts per hour
    otp: 30, // 30 OTP requests per hour
    refresh: 100, // 100 refresh token requests per hour
  };
  private readonly TIME_WINDOW = 60 * 60; // 1 hour in seconds

  constructor(redisUrl: string, redisPassword?: string) {
    const redisOptions: any = { url: redisUrl };
    if (redisPassword) {
      redisOptions.password = redisPassword;
    }
    this.redisClient = createClient(redisOptions);
    this.redisClient.connect().catch(console.error);
  }

  async canPerformOperation(
    identifier: string,
    operation: string,
  ): Promise<boolean> {
    const limit = this.OPERATION_LIMITS[operation] || 100; // Default to 100 if not specified
    const key = `auth_${operation}:${identifier}`;

    const currentCount = await this.redisClient.get(key);
    const count = currentCount ? parseInt(currentCount, 10) : 0;

    return count < limit;
  }

  async recordOperation(identifier: string, operation: string): Promise<void> {
    const key = `auth_${operation}:${identifier}`;

    // Increment the counter
    const currentCount = await this.redisClient.incr(key);

    // If this is the first operation, set the expiration
    if (currentCount === 1) {
      await this.redisClient.expire(key, this.TIME_WINDOW);
    }
  }

  async getOperationsRemaining(
    identifier: string,
    operation: string,
  ): Promise<number> {
    const limit = this.OPERATION_LIMITS[operation] || 100; // Default to 100 if not specified
    const key = `auth_${operation}:${identifier}`;

    const currentCount = await this.redisClient.get(key);
    const count = currentCount ? parseInt(currentCount, 10) : 0;

    return Math.max(0, limit - count);
  }

  // OTP-specific rate limiting methods to match specification
  async canRequestOTP(
    phone: string,
    ip: string,
  ): Promise<{ canRequest: boolean; reason?: string }> {
    // Check phone-based limit: 5 attempts/hour/phone
    const phoneKey = `otp_phone:${phone}`;
    const phoneCount = await this.redisClient.get(phoneKey);
    const phoneAttempts = phoneCount ? parseInt(phoneCount, 10) : 0;

    if (phoneAttempts >= 5) {
      return {
        canRequest: false,
        reason: "Too many OTP requests for this phone number",
      };
    }

    // Check IP-based limit: 30 attempts/hour/IP
    const ipKey = `otp_ip:${ip}`;
    const ipCount = await this.redisClient.get(ipKey);
    const ipAttempts = ipCount ? parseInt(ipCount, 10) : 0;

    if (ipAttempts >= 30) {
      return {
        canRequest: false,
        reason: "Too many OTP requests from this IP address",
      };
    }

    return { canRequest: true };
  }

  async recordOTPRequest(phone: string, ip: string): Promise<void> {
    const phoneKey = `otp_phone:${phone}`;
    const ipKey = `otp_ip:${ip}`;

    // Increment counters
    const phoneCount = await this.redisClient.incr(phoneKey);
    const ipCount = await this.redisClient.incr(ipKey);

    // Set expiration if this is the first request
    if (phoneCount === 1) {
      await this.redisClient.expire(phoneKey, this.TIME_WINDOW);
    }

    if (ipCount === 1) {
      await this.redisClient.expire(ipKey, this.TIME_WINDOW);
    }
  }
}
