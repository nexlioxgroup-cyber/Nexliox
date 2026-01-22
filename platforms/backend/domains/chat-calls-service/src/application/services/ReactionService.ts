import { ReactionRepository } from "../../domain/repositories/ReactionRepository";
import { Reaction } from "../../domain/models/Reaction";

export interface ReactionService {
  // Add a reaction to a message
  addReaction(
    messageId: string,
    userId: string,
    reactionType: string,
  ): Promise<Reaction>;

  // Remove a reaction from a message
  removeReaction(
    messageId: string,
    userId: string,
    reactionType: string,
  ): Promise<boolean>;

  // Get all reactions for a message
  getReactionsForMessage(messageId: string): Promise<Reaction[]>;

  // Get all reactions by a user
  getReactionsByUser(userId: string): Promise<Reaction[]>;
}

export class ReactionServiceImpl implements ReactionService {
  constructor(private reactionRepository: ReactionRepository) {}

  async addReaction(
    messageId: string,
    userId: string,
    reactionType: string,
  ): Promise<Reaction> {
    // Check if the reaction already exists
    const existingReaction =
      await this.reactionRepository.findByMessageUserAndType(
        messageId,
        userId,
        reactionType,
      );

    if (existingReaction) {
      // Reaction already exists, return it
      return existingReaction;
    }

    // Create a new reaction
    return this.reactionRepository.create({
      messageId,
      userId,
      reactionType,
    });
  }

  async removeReaction(
    messageId: string,
    userId: string,
    reactionType: string,
  ): Promise<boolean> {
    // Delete the reaction
    return this.reactionRepository.deleteByMessageUserAndType(
      messageId,
      userId,
      reactionType,
    );
  }

  async getReactionsForMessage(messageId: string): Promise<Reaction[]> {
    return this.reactionRepository.findByMessageId(messageId);
  }

  async getReactionsByUser(userId: string): Promise<Reaction[]> {
    return this.reactionRepository.findByUserId(userId);
  }
}
