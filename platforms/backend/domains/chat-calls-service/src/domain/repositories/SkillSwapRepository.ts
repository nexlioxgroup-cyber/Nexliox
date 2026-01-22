import { SkillSwapSession } from '../models/SkillSwap';

export interface SkillSwapRepository {
  create(session: Omit<SkillSwapSession, 'id' | 'createdAt' | 'participants' | 'status'>): Promise<SkillSwapSession>;
  findById(id: string): Promise<SkillSwapSession | null>;
  addParticipant(id: string, userId: string): Promise<SkillSwapSession>;
  cancel(id: string): Promise<void>;
}