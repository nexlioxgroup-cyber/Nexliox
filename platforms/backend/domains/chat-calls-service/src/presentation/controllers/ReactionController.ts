import { FastifyInstance, FastifyRequest, FastifyReply } from "fastify";
import { ReactionService } from "../../application/services/ReactionService";
import { authenticate } from "../middleware/rbac.middleware";

export class ReactionController {
  constructor(private readonly reactionService: ReactionService) {}

  async registerRoutes(fastify: FastifyInstance): Promise<void> {
    // Add a reaction to a message
    fastify.post("/conversations/:conversationId/messages/:messageId/react", {
      preHandler: [authenticate],
      handler: this.addReaction.bind(this),
    });

    // Remove a reaction from a message
    fastify.delete(
      "/conversations/:conversationId/messages/:messageId/react/:reactionType",
      {
        preHandler: [authenticate],
        handler: this.removeReaction.bind(this),
      },
    );

    // Get all reactions for a message
    fastify.get(
      "/conversations/:conversationId/messages/:messageId/reactions",
      {
        preHandler: [authenticate],
        handler: this.getReactionsForMessage.bind(this),
      },
    );
  }

  private async addReaction(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { conversationId, messageId } = request.params as any;
      const { reactionType } = request.body as any;
      // @ts-ignore
      const userId = ((request as any).user as any).userId;

      // Validate request
      if (!reactionType) {
        return reply.code(400).send({ error: "reactionType is required" });
      }

      const reaction = await this.reactionService.addReaction(
        messageId,
        userId,
        reactionType,
      );
      reply.code(201).send(reaction);
    } catch (error: any) {
      reply.code(500).send({ error: error.message });
    }
  }

  private async removeReaction(request: FastifyRequest, reply: FastifyReply) {
    try {
      const { conversationId, messageId, reactionType } = request.params as any;
      // @ts-ignore
      const userId = ((request as any).user as any).userId;

      const removed = await this.reactionService.removeReaction(
        messageId,
        userId,
        reactionType,
      );
      if (removed) {
        reply.send({ message: "Reaction removed successfully" });
      } else {
        reply.code(404).send({ error: "Reaction not found" });
      }
    } catch (error: any) {
      reply.code(500).send({ error: error.message });
    }
  }

  private async getReactionsForMessage(
    request: FastifyRequest,
    reply: FastifyReply,
  ) {
    try {
      const { conversationId, messageId } = request.params as any;

      const reactions =
        await this.reactionService.getReactionsForMessage(messageId);
      reply.send(reactions);
    } catch (error: any) {
      reply.code(500).send({ error: error.message });
    }
  }
}
