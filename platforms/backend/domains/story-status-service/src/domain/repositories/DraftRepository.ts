import { Draft } from '../models';

export interface DraftRepository {
  create(draft: Draft): Promise<Draft>;
  findById(id: string): Promise<Draft | null>;
  findByUserId(userId: string): Promise<Draft[]>;
  update(draft: Draft): Promise<Draft>;
  delete(id: string): Promise<void>;
  findExpired(): Promise<Draft[]>;
  
  // Draft retention methods
  deleteExpired(): Promise<number>;
}