// Authentication middleware

import { JWTService } from "../../infrastructure/security/JWTService";

export interface AuthenticatedRequest {
  userId: string;
  role: string;
}

export class AuthMiddleware {
  constructor(private jwtService: JWTService) {}

  async authenticate(token: string): Promise<AuthenticatedRequest | null> {
    try {
      const payload = await this.jwtService.verify(token);
      if (
        payload &&
        typeof payload === "object" &&
        "userId" in payload &&
        "role" in payload
      ) {
        return {
          userId: payload.userId as string,
          role: payload.role as string,
        };
      }
      return null;
    } catch (error) {
      return null;
    }
  }
}
