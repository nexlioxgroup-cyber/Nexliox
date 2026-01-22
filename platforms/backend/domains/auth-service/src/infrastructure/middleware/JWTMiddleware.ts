import { FastifyRequest, FastifyReply, DoneFuncWithErrOrRes } from "fastify";
import { TokenService } from "../../application/services/TokenService";

export interface JWTMiddlewareOptions {
  tokenService: TokenService;
}

export class JWTMiddleware {
  constructor(private tokenService: TokenService) {}

  async extractUserId(
    request: FastifyRequest,
    reply: FastifyReply,
    done: DoneFuncWithErrOrRes,
  ) {
    try {
      const authHeader = request.headers.authorization;

      if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return reply
          .status(401)
          .send({ error: "Missing or invalid authorization header" });
      }

      const token = authHeader.substring(7);
      const decoded = await this.tokenService.verifyAccessToken(token);

      if (!decoded) {
        return reply.status(401).send({ error: "Invalid or expired token" });
      }

      // Add userId to request object
      (request as any).userId = decoded.userId;
      (request as any).userRole = decoded.role;

      done();
      return;
    } catch (error) {
      return reply.status(401).send({ error: "Invalid token" });
    }
  }
}
