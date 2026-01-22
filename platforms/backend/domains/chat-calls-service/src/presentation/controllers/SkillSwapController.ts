import { SkillSwapService } from '../../application/services/SkillSwapService';

export class SkillSwapController {
  private svc: SkillSwapService;

  constructor(svc: SkillSwapService) {
    this.svc = svc;
  }

  public async create(req: any, reply: any) {
    try {
      const body = req.body;
      const s = await this.svc.createSession(body);
      return reply.code(201).send(s);
    } catch (err: any) {
      return reply.code(400).send({ error: err.message });
    }
  }

  public async join(req: any, reply: any) {
    try {
      const id = req.params.id;
      const userId = req.body.userId;
      const s = await this.svc.joinSession(id, userId);
      return reply.send(s);
    } catch (err: any) {
      return reply.code(400).send({ error: err.message });
    }
  }
}