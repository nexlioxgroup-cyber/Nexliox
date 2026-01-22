import { FastifyInstance } from 'fastify';
import { metricsRegister } from '../../infrastructure/observability';

export async function metricsRoutes(fastify: FastifyInstance) {
  fastify.get('/metrics', async (request, reply) => {
    try {
      const metrics = await metricsRegister.metrics();
      reply
        .header('Content-Type', metricsRegister.contentType)
        .send(metrics);
    } catch (error) {
      console.error('Error generating metrics', error);
      reply.status(500).send({ error: 'Failed to generate metrics' });
    }
  });
}