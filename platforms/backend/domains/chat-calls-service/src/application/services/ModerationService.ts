import { ModerationRepository } from '../../domain/repositories/ModerationRepository';
import { localEventBus } from '../../utils/LocalEventBus';

export class ModerationService {
  private repo: ModerationRepository;

  constructor(repo: ModerationRepository) {
    this.repo = repo;
  }

  public async reportScreenshot(roomId: string, userId: string, details?: any) {
    // rate-limit multiple reports from the same user in a short window (60s)
    const recent = await this.repo.findByRoom(roomId);
    const now = Date.now();
    const dup = recent.find((a) => a.reportedBy === userId && a.type === 'screenshot' && (now - new Date(a.createdAt).getTime()) < 60 * 1000);
    if (dup) {
      // return existing alert instead of creating a new one
      return dup;
    }

    const alert = await this.repo.create({ roomId, reportedBy: userId, type: 'screenshot', details });
    // notify local systems (moderation workflow, notifications)
    localEventBus.emit('moderation.alert.created', alert);
    return alert;
  }
}