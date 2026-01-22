import { CallSession } from "../models/CallSession";

export interface CallSessionRepository {
  create(session: Omit<CallSession, "id" | "createdAt">): Promise<CallSession>;
  findById(id: string): Promise<CallSession | null>;
  findByConversationId(conversationId: string): Promise<CallSession[]>;
  update(id: string, updates: Partial<CallSession>): Promise<CallSession>;
  endSession(id: string, endedAt: Date): Promise<CallSession>;
  delete(id: string): Promise<void>;
  // Method for call recording processing
  findCallSessionsWithUnprocessedRecordings(): Promise<CallSession[]>;

  // Method for recording retention enforcement
  findCallSessionsWithExpiredRecordings(
    cutoffDate: Date,
  ): Promise<CallSession[]>;
}
