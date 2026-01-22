import { FastifyInstance } from 'fastify';
import { ServiceFactory } from '../../infrastructure/factories/ServiceFactory';
import { ModerationController } from '../controllers/ModerationController';

export async function moderationRoutes(server: FastifyInstance) {
  const factory = ServiceFactory.getInstance();
  const repo = factory.createModerationRepository();
  const svc = factory.createModerationService(repo);
  const controller = new ModerationController(svc, repo);

  server.get('/moderation/alerts', controller.listAlerts.bind(controller));
  server.post('/moderation/alerts/:id/resolve', controller.resolveAlert.bind(controller));
}