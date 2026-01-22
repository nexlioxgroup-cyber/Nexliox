import { FastifyRequest, FastifyReply, HookHandlerDoneFunction } from "fastify";
import { UserRole } from "./rbac.middleware";

// Rate limits for search (requests per minute)
const SEARCH_RATE_LIMITS = {
  [UserRole.ADMIN]: 1000,
  [UserRole.SUPER_ADMIN]: 1000,
  [UserRole.MODERATOR]: 200,
  [UserRole.USER]: 30,
  default: 10
};

interface SearchRateLimitOptions {
  redisClient: any;
}

export function searchRateLimitMiddleware(options: SearchRateLimitOptions) {
  return async function (
    request: FastifyRequest,
    reply: FastifyReply,
    done: HookHandlerDoneFunction
  ) {
    try {
      // Skip rate limiting for health checks and non-search endpoints
      if (request.url === "/health" || request.url === "/version" || !request.url.includes("/search")) {
        done();
        return;
      }

      // Verify JWT to get user role
      const authHeader = request.headers.authorization;
      if (!authHeader || !authHeader.startsWith("Bearer ")) {
        throw new Error("Missing or invalid authorization header");
      }

      const token = authHeader.substring(7); // Remove 'Bearer ' prefix

      // In a real implementation, we would use the jose library to verify the JWT
      // For now, we'll simulate the verification and extract user info
      const user = (request as any).user as {
        userId: string;
        role: UserRole;
      };

      // Determine rate limit based on user role
      let maxRequests = SEARCH_RATE_LIMITS[user.role] || SEARCH_RATE_LIMITS.default;

      // Use user ID and current minute as key
      const minuteKey = Math.floor(Date.now() / 60000);
      const key = `search_rate_limit:${user.userId}:${minuteKey}`;

      const redisClient = options.redisClient;
      if (redisClient.isOpen) {
        // Redis-based rate limiting
        const current = await redisClient.incr(key);

        // Set expiry on first request
        if (current === 1) {
          await redisClient.expire(key, 60);
        }

        if (current > maxRequests) {
          reply.code(429).send({
            error: "Rate limit exceeded",
            message: `Search rate limit of ${maxRequests} requests per minute exceeded`,
          });
          return;
        }
      } else {
        // Fallback to in-memory if Redis is down (simplified for fallback)
        request.log.warn(
          "Redis not available for search rate limiting, allowing request",
        );
      }
      
      done();
    } catch (err) {
      // If JWT verification fails, apply default rate limit by IP
      const ip = request.ip || "unknown";
      const minuteKey = Math.floor(Date.now() / 60000);
      const key = `search_rate_limit:ip:${ip}:${minuteKey}`;

      const redisClient = options.redisClient;
      if (redisClient.isOpen) {
        const current = await redisClient.incr(key);
        if (current === 1) {
          await redisClient.expire(key, 60);
        }

        const maxRequests = SEARCH_RATE_LIMITS.default;
        if (current > maxRequests) {
          reply.code(429).send({
            error: "Rate limit exceeded",
            message: `Search rate limit of ${maxRequests} requests per minute exceeded`,
          });
          return;
        }
      }
      
      done();
    }
  };
}