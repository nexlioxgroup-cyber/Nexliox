import { FastifyRequest, FastifyReply } from "fastify";
import jwt from "jsonwebtoken";
import { EnvConfig } from "../../config/env-schema";

declare module "fastify" {
  interface FastifyRequest {
    user?: {
      id: string;
      role: string;
    };
  }
}

export function verifyToken(config: EnvConfig) {
  return async function (request: FastifyRequest, reply: FastifyReply) {
    const authHeader = request.headers.authorization;

    if (!authHeader) {
      reply.status(401).send({
        code: "UNAUTHORIZED",
        message: "Authorization header is required",
      });
      return;
    }

    const token = authHeader.replace("Bearer ", "");

    try {
      const decoded = jwt.verify(token, config.NEXLIOX_JWT_SECRET) as {
        id: string;
        role: string;
      };
      request.user = {
        id: decoded.id,
        role: decoded.role,
      };
    } catch (error) {
      reply.status(401).send({
        code: "UNAUTHORIZED",
        message: "Invalid or expired token",
      });
    }
  };
}

export function requireRole(roles: string[]) {
  return async function (request: FastifyRequest, reply: FastifyReply) {
    if (!request.user) {
      reply.status(401).send({
        code: "UNAUTHORIZED",
        message: "Authentication required",
      });
      return;
    }

    if (!roles.includes(request.user.role)) {
      reply.status(403).send({
        code: "FORBIDDEN",
        message: "Insufficient permissions",
      });
      return; // Add return to prevent further execution
    }
  };
}

export function requireCommunityOwnership(communityService: any) {
  return async function (
    request: FastifyRequest<{ Params: { id?: string; communityId?: string } }>,
    reply: FastifyReply,
  ) {
    if (!request.user) {
      reply.status(401).send({
        code: "UNAUTHORIZED",
        message: "Authentication required",
      });
      return;
    }

    // Extract community ID from request parameters
    const communityId = request.params.id || request.params.communityId;
    if (!communityId) {
      reply.status(400).send({
        code: "INVALID_REQUEST",
        message: "Community ID is required",
      });
      return;
    }

    try {
      // Get the community to check ownership
      const community = await communityService.getCommunity(communityId);
      if (community.ownerId !== request.user.id) {
        reply.status(403).send({
          code: "FORBIDDEN",
          message: "Only community owners can perform this action",
        });
        return;
      }
    } catch (error: any) {
      if (error.message.includes("not found")) {
        reply.status(404).send({
          code: "NOT_FOUND",
          message: "Community not found",
        });
      } else {
        reply.status(500).send({
          code: "INTERNAL_ERROR",
          message: "Failed to verify community ownership",
        });
      }
      return;
    }
  };
}

export function requireCommunityMembership(communityService: any) {
  return async function (
    request: FastifyRequest<{ Params: { id?: string; communityId?: string } }>,
    reply: FastifyReply,
  ) {
    if (!request.user) {
      reply.status(401).send({
        code: "UNAUTHORIZED",
        message: "Authentication required",
      });
      return;
    }

    // Extract community ID from request parameters
    const communityId = request.params.id || request.params.communityId;
    if (!communityId) {
      reply.status(400).send({
        code: "INVALID_REQUEST",
        message: "Community ID is required",
      });
      return;
    }

    try {
      // Check if user is a member of the community
      const isMember = await communityService.isUserMember(
        communityId,
        request.user.id,
      );
      if (!isMember) {
        reply.status(403).send({
          code: "FORBIDDEN",
          message:
            "You must be a member of this community to perform this action",
        });
        return;
      }
    } catch (error: any) {
      if (error.message.includes("not found")) {
        reply.status(404).send({
          code: "NOT_FOUND",
          message: "Community not found",
        });
      } else {
        reply.status(500).send({
          code: "INTERNAL_ERROR",
          message: "Failed to verify community membership",
        });
      }
      return;
    }
  };
}

export function requireCommunityModerator(communityService: any) {
  return async function (
    request: FastifyRequest<{ Params: { id?: string; communityId?: string } }>,
    reply: FastifyReply,
  ) {
    if (!request.user) {
      reply.status(401).send({
        code: "UNAUTHORIZED",
        message: "Authentication required",
      });
      return;
    }

    // Extract community ID from request parameters
    const communityId = request.params.id || request.params.communityId;
    if (!communityId) {
      reply.status(400).send({
        code: "INVALID_REQUEST",
        message: "Community ID is required",
      });
      return;
    }

    try {
      // Check if user is a member of the community
      const isMember = await communityService.isUserMember(
        communityId,
        request.user.id,
      );
      if (!isMember) {
        reply.status(403).send({
          code: "FORBIDDEN",
          message:
            "You must be a member of this community to perform this action",
        });
        return;
      }

      // Check user's role in the community
      const role = await communityService.getUserRole(
        communityId,
        request.user.id,
      );
      if (role !== "moderator" && role !== "admin") {
        reply.status(403).send({
          code: "FORBIDDEN",
          message: "Only moderators and admins can perform this action",
        });
        return;
      }
    } catch (error: any) {
      if (error.message.includes("not found")) {
        reply.status(404).send({
          code: "NOT_FOUND",
          message: "Community not found",
        });
      } else {
        reply.status(500).send({
          code: "INTERNAL_ERROR",
          message: "Failed to verify community moderator status",
        });
      }
      return;
    }
  };
}
