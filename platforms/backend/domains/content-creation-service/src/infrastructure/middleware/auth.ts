import { FastifyRequest, FastifyReply, DoneFuncWithErrOrRes } from "fastify";
import { validateEnv } from "../../config/env-schema";
import * as jwt from "jsonwebtoken";

const env = validateEnv();

export interface AuthenticatedRequest extends FastifyRequest {
  user?: {
    id: string;
    role: string;
  };
}

export const authenticate = async (
  request: FastifyRequest,
  reply: FastifyReply,
) => {
  const authHeader = request.headers.authorization;

  if (!authHeader) {
    reply.status(401).send({ error: "Missing authorization header" });
    return reply;
  }

  const token = authHeader.replace("Bearer ", "");

  if (!token) {
    reply.status(401).send({ error: "Invalid authorization header format" });
    return reply;
  }

  try {
    const decoded = jwt.verify(
      token,
      env.NEXLIOX_CONTENT_CREATION_JWT_SECRET,
    ) as {
      userId: string;
      role: string;
    };

    (request as AuthenticatedRequest).user = {
      id: decoded.userId,
      role: decoded.role,
    };

    return;
  } catch (error) {
    reply.status(401).send({ error: "Invalid or expired token" });
    return reply;
  }
};

export const authorize = (roles: string[]) => {
  return async (request: FastifyRequest, reply: FastifyReply) => {
    const authenticatedRequest = request as AuthenticatedRequest;

    if (!authenticatedRequest.user) {
      reply.status(401).send({ error: "Authentication required" });
      return reply;
    }

    if (!roles.includes(authenticatedRequest.user.role)) {
      reply.status(403).send({ error: "Insufficient permissions" });
      return reply;
    }

    return;
  };
};
