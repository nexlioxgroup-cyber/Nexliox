import { hash, verify, argon2id } from "argon2";
import { PasswordService } from "../../application/services/PasswordService";

export class PasswordServiceImpl implements PasswordService {
  private readonly MIN_PASSWORD_LENGTH = 8;
  private readonly MAX_PASSWORD_LENGTH = 128;

  async hashPassword(password: string): Promise<string> {
    return await hash(password, {
      type: argon2id,
      memoryCost: 65536, // 64 MB
      timeCost: 3,
      parallelism: 4,
    });
  }

  async verifyPassword(password: string, hash: string): Promise<boolean> {
    return await verify(hash, password);
  }

  validatePasswordStrength(password: string): boolean {
    // Check length
    if (
      password.length < this.MIN_PASSWORD_LENGTH ||
      password.length > this.MAX_PASSWORD_LENGTH
    ) {
      return false;
    }

    // Check for at least one uppercase letter
    if (!/[A-Z]/.test(password)) {
      return false;
    }

    // Check for at least one lowercase letter
    if (!/[a-z]/.test(password)) {
      return false;
    }

    // Check for at least one digit
    if (!/\d/.test(password)) {
      return false;
    }

    // Check for at least one special character
    if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
      return false;
    }

    return true;
  }
}
