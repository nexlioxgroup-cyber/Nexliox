import { ModerationService } from '../../application/services/ModerationService';
import { ModerationRepository } from '../../domain/repositories/ModerationRepository';

export class ModerationController {
  private svc: ModerationService;
  private repo: ModerationRepository;

  constructor(svc: ModerationService, repo: ModerationRepository) {
    this.svc = svc;
    this.repo = repo;
  }

  public async listAlerts(req: any, reply: any) {
    const roomId = (req.query && req.query.roomId) || null;
    if (roomId) {
      const alerts = await this.repo.findByRoom(roomId);
      return reply.send({ alerts });
    }
    // Not implementing full listing with paging; return empty
    return reply.send({ alerts: [] });
  }

  public async resolveAlert(req: any, reply: any) {
    const id = req.params.id;
    await this.repo.updateStatus(id, 'resolved');
    return reply.send({ ok: true });
  }
}