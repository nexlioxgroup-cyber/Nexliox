import { FastifyInstance } from 'fastify';
import { InMemorySkillSwapRepository } from '../../infrastructure/repositories/InMemorySkillSwapRepository';
import { SkillSwapService } from '../../application/services/SkillSwapService';
import { SkillSwapController } from '../controllers/SkillSwapController';

export async function skillSwapRoutes(server: FastifyInstance) {
  const repo = new InMemorySkillSwapRepository();
  const svc = new SkillSwapService(repo);
  const controller = new SkillSwapController(svc);

  server.post('/skill-swaps', controller.create.bind(controller));
  server.post('/skill-swaps/:id/join', controller.join.bind(controller));
}