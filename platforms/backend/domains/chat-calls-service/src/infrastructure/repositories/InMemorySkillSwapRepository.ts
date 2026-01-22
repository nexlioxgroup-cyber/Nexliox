import { SkillSwapRepository } from '../../domain/repositories/SkillSwapRepository';
import { SkillSwapSession } from '../../domain/models/SkillSwap';
import { v4 as uuidv4 } from 'uuid';

export class InMemorySkillSwapRepository implements SkillSwapRepository {
  private store: SkillSwapSession[] = [];

  async create(session: Omit<SkillSwapSession, 'id' | 'createdAt' | 'participants' | 'status'>) {
    const s: SkillSwapSession = {
      id: uuidv4(),
      createdAt: new Date().toISOString(),
      participants: [],
      status: 'scheduled',
      ...session,
    } as SkillSwapSession;
    this.store.push(s);
    return s;
  }

  async findById(id: string) {
    return this.store.find((s) => s.id === id) || null;
  }

  async addParticipant(id: string, userId: string) {
    const s = this.store.find((ss) => ss.id === id);
    if (!s) throw new Error('Not found');
    if (s.participantsLimit && s.participants.length >= s.participantsLimit) throw new Error('Full');
    s.participants.push(userId);
    return s;
  }

  async cancel(id: string) {
    const s = this.store.find((ss) => ss.id === id);
    if (s) s.status = 'cancelled';
  }
}