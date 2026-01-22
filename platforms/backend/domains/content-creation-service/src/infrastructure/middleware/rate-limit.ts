import { FastifyRequest, FastifyReply } from "fastify";
import { validateEnv } from "../../config/env-schema";

const env = validateEnv();

// In-memory store for rate limiting
// In production, you should use Redis or another distributed store
const rateLimitStore = new Map<string, { count: number; resetTime: number }>();

const RATE_LIMIT_WINDOW_MS = parseInt(
  env.NEXLIOX_CONTENT_CREATION_RATE_LIMIT_WINDOW_MS,
  10,
);
const RATE_LIMIT_MAX_REQUESTS = parseInt(
  env.NEXLIOX_CONTENT_CREATION_RATE_LIMIT_MAX_REQUESTS,
  10,
);

export const rateLimit = async (
  request: FastifyRequest,
  reply: FastifyReply,
) => {
  const clientId = request.ip; // Use IP address as client identifier
  const now = Date.now();

  // Clean up expired entries
  for (const [key, value] of rateLimitStore.entries()) {
    if (value.resetTime < now) {
      rateLimitStore.delete(key);
    }
  }

  const clientData = rateLimitStore.get(clientId) || {
    count: 0,
    resetTime: now + RATE_LIMIT_WINDOW_MS,
  };

  // Reset count if window has passed
  if (clientData.resetTime < now) {
    clientData.count = 0;
    clientData.resetTime = now + RATE_LIMIT_WINDOW_MS;
  }

  // Increment request count
  clientData.count++;
  rateLimitStore.set(clientId, clientData);

  // Check if limit exceeded
  if (clientData.count > RATE_LIMIT_MAX_REQUESTS) {
    reply.status(429).send({
      error: "Rate limit exceeded",
      limit: RATE_LIMIT_MAX_REQUESTS,
      window: RATE_LIMIT_WINDOW_MS,
      resetTime: clientData.resetTime,
    });
    return reply;
  }

  // Set rate limit headers
  reply.header("X-RateLimit-Limit", RATE_LIMIT_MAX_REQUESTS);
  reply.header(
    "X-RateLimit-Remaining",
    Math.max(0, RATE_LIMIT_MAX_REQUESTS - clientData.count),
  );
  reply.header("X-RateLimit-Reset", clientData.resetTime);

  return;
};
