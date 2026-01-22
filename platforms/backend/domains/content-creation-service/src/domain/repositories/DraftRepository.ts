import { Draft } from "../models/Draft";

export interface DraftRepository {
  create(draft: Omit<Draft, "id" | "createdAt" | "updatedAt">): Promise<Draft>;
  findById(id: string): Promise<Draft | null>;
  findByUserId(userId: string): Promise<Draft[]>;
  update(
    id: string,
    updates: Partial<Omit<Draft, "id" | "createdAt" | "userId">>,
  ): Promise<Draft>;
  delete(id: string): Promise<boolean>;
  deleteExpired(): Promise<number>;
}
