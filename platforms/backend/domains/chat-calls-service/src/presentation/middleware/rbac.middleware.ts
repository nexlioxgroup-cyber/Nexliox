import { FastifyRequest, FastifyReply } from "fastify";
import { ConversationMemberRepository } from "../../domain/repositories/ConversationMemberRepository";

export enum UserRole {
  USER = "user",
  ADMIN = "admin",
  MODERATOR = "moderator",
  SUPER_ADMIN = "super_admin",
}

export interface JwtPayload {
  userId: string;
  role: UserRole;
  [key: string]: any;
}

let conversationMemberRepository: ConversationMemberRepository | null = null;

export const setConversationMemberRepository = (
  repo: ConversationMemberRepository,
) => {
  conversationMemberRepository = repo;
};

export const authenticate = async (
  request: FastifyRequest,
  reply: FastifyReply,
) => {
  try {
    // @ts-ignore
    await request.jwtVerify();
  } catch (err) {
    reply.code(401).send({ error: "Unauthorized" });
  }
};

export const authorize = (requiredRoles: UserRole[]) => {
  return async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      // @ts-ignore
      const user = (request as any).user as JwtPayload;

      if (!user || !user.role) {
        reply.code(403).send({ error: "Forbidden: No role assigned" });
        return;
      }

      if (!requiredRoles.includes(user.role)) {
        reply.code(403).send({ error: "Forbidden: Insufficient permissions" });
        return;
      }
    } catch (err) {
      reply.code(403).send({ error: "Forbidden: Access denied" });
    }
  };
};

export const requireConversationMembership = (
  conversationIdParam: string = "id",
) => {
  return async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      if (!conversationMemberRepository) {
        console.error(
          "ConversationMemberRepository not initialized in middleware",
        );
        reply.code(500).send({ error: "Internal Server Error" });
        return;
      }

      const params = request.params as any;
      const conversationId = params[conversationIdParam];
      // @ts-ignore
      const user = (request as any).user as JwtPayload;

      if (!conversationId) {
        reply.code(400).send({ error: "Conversation ID required" });
        return;
      }

      const member =
        await conversationMemberRepository.findByConversationIdAndUserId(
          conversationId,
          user.userId,
        );

      if (!member) {
        reply
          .code(403)
          .send({ error: "Forbidden: Not a member of this conversation" });
        return;
      }

      // Attach member to request for downstream use if needed
      (request as any).member = member;
    } catch (err) {
      console.error("Error in requireConversationMembership middleware:", err);
      reply.code(500).send({ error: "Internal Server Error" });
    }
  };
};
