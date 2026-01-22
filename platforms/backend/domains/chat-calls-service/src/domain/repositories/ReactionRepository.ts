import { Reaction } from "../models/Reaction";

export interface ReactionRepository {
  // Create a new reaction
  create(
    reaction: Omit<Reaction, "id" | "createdAt" | "updatedAt">,
  ): Promise<Reaction>;

  // Find reactions by message ID
  findByMessageId(messageId: string): Promise<Reaction[]>;

  // Find reactions by user ID
  findByUserId(userId: string): Promise<Reaction[]>;

  // Find a specific reaction by message ID, user ID, and reaction type
  findByMessageUserAndType(
    messageId: string,
    userId: string,
    reactionType: string,
  ): Promise<Reaction | null>;

  // Delete a reaction
  delete(id: string): Promise<void>;

  // Delete a specific reaction by message ID, user ID, and reaction type
  deleteByMessageUserAndType(
    messageId: string,
    userId: string,
    reactionType: string,
  ): Promise<boolean>;
}
