import { Draft } from '../../domain/models';

export interface DraftService {
  createDraft(draft: Omit<Draft, 'id' | 'createdAt' | 'updatedAt'>): Promise<Draft>;
  getDraftById(id: string): Promise<Draft | null>;
  getDraftsByUserId(userId: string): Promise<Draft[]>;
  updateDraft(draft: Draft): Promise<Draft>;
  deleteDraft(id: string): Promise<void>;
  
  // Draft retention methods
  cleanupExpiredDrafts(): Promise<number>;
  extendDraftRetention(userId: string, draftId: string): Promise<Draft | null>;
}