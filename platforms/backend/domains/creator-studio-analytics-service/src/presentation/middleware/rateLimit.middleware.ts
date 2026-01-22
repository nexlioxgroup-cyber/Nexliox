// Rate limiting middleware

import { RateLimitService } from "../../infrastructure/security/RateLimitService";

export class RateLimitMiddleware {
  constructor(private rateLimitService: RateLimitService) {}

  async isRateLimited(key: string): Promise<boolean> {
    return this.rateLimitService.isRateLimited(key);
  }
}
