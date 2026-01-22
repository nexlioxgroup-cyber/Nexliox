export interface RateLimitService {
  /**
   * Check if a user has exceeded their rate limit for auth operations
   * @param identifier The identifier (phone, email, IP, etc.)
   * @param operation The operation being rate limited (login, signup, otp, etc.)
   * @returns True if the identifier can perform the operation, false if they've exceeded their limit
   */
  canPerformOperation(identifier: string, operation: string): Promise<boolean>;

  /**
   * Record an auth operation for rate limiting purposes
   * @param identifier The identifier (phone, email, IP, etc.)
   * @param operation The operation being rate limited
   */
  recordOperation(identifier: string, operation: string): Promise<void>;

  /**
   * Get the number of operations remaining for an identifier
   * @param identifier The identifier (phone, email, IP, etc.)
   * @param operation The operation being rate limited
   * @returns The number of operations remaining
   */
  getOperationsRemaining(
    identifier: string,
    operation: string,
  ): Promise<number>;

  /**
   * Check if an OTP request is allowed based on phone and IP rate limits
   * @param phone The phone number
   * @param ip The IP address
   * @returns Object with canRequest boolean and optional reason
   */
  canRequestOTP(
    phone: string,
    ip: string,
  ): Promise<{ canRequest: boolean; reason?: string }>;

  /**
   * Record an OTP request for rate limiting purposes
   * @param phone The phone number
   * @param ip The IP address
   */
  recordOTPRequest(phone: string, ip: string): Promise<void>;
}
