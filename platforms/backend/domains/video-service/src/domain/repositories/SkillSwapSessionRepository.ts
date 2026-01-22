import { SkillSwapSession } from '../models/SkillSwapSession';

export interface SkillSwapSessionRepository {
  create(session: SkillSwapSession): Promise<SkillSwapSession>;
  findById(id: string): Promise<SkillSwapSession | null>;
  update(id: string, updates: Partial<SkillSwapSession>): Promise<SkillSwapSession>;
  delete(id: string): Promise<void>;
  findByVideoId(videoId: string): Promise<SkillSwapSession[]>;
  findByUserId(userId: string): Promise<SkillSwapSession[]>;
  findBySkillName(skillName: string): Promise<SkillSwapSession[]>;
  addParticipant(sessionId: string, userId: string): Promise<SkillSwapSession>;
  removeParticipant(sessionId: string, userId: string): Promise<SkillSwapSession>;
  addFeedback(sessionId: string, fromUserId: string, toUserId: string, rating: number, comment: string): Promise<SkillSwapSession>;
}