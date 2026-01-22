import { SkillSwapRepository } from '../../domain/repositories/SkillSwapRepository';

export class SkillSwapService {
  private repo: SkillSwapRepository;

  constructor(repo: SkillSwapRepository) {
    this.repo = repo;
  }

  public async createSession(data: any) {
    if (!data.hostId || !data.title || !data.startsAt || !data.durationMinutes) {
      throw new Error('Missing fields');
    }
    return await this.repo.create({
      hostId: data.hostId,
      title: data.title,
      description: data.description,
      startsAt: data.startsAt,
      durationMinutes: data.durationMinutes,
      priceCents: data.priceCents,
      participantsLimit: data.participantsLimit,
    });
  }

  public async joinSession(id: string, userId: string) {
    return await this.repo.addParticipant(id, userId);
  }

  public async cancelSession(id: string) {
    await this.repo.cancel(id);
  }
}