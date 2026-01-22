export interface OTPService {
  generateOTP(): string;
  hashOTP(code: string): Promise<string>;
  verifyOTP(code: string, hash: string): Promise<boolean>;
  sendOTP(phone: string, code: string): Promise<void>;
}
