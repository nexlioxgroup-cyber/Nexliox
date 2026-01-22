import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { VideoService } from '../../application/services/VideoService';
import { withSpan, addSpanAttributes } from '../../infrastructure/observability/tracing';

export class ViewController {
  constructor(private videoService: VideoService) {}

  async registerRoutes(fastify: FastifyInstance) {
    // Track video view
    fastify.post('/videos/:id/view', {
      schema: {
        params: {
          type: 'object',
          required: ['id'],
          properties: {
            id: { type: 'string', format: 'uuid' }
          }
        },
        body: {
          type: 'object',
          properties: {
            playbackPosition: { type: 'integer' },
            viewportFraction: { type: 'number' },
            duration: { type: 'integer' }
          }
        },
        response: {
          200: {
            type: 'null'
          }
        }
      }
    }, async (request: FastifyRequest<{ Params: { id: string }, Body: { playbackPosition: number, viewportFraction: number, duration: number }, Headers: { authorization: string } }>, reply: FastifyReply) => {
      try {
        // Extract user ID from JWT token (simplified for this example)
        const userId = 'user-id-from-token'; // In a real implementation, extract from request.user or similar
        
        await withSpan('ViewController.trackView', async () => {
          addSpanAttributes({
            'video.id': request.params.id,
            'user.id': userId,
            'view.playbackPosition': request.body.playbackPosition,
            'view.viewportFraction': request.body.viewportFraction,
            'view.duration': request.body.duration
          });
          
          // Extract IP address and user agent from request
          const ipAddress = request.ip || request.headers['x-forwarded-for'] as string || request.headers['x-real-ip'] as string || 'unknown';
          const userAgent = request.headers['user-agent'] as string || 'unknown';
          
          // In a real implementation, we would pass this information to the service
          // For now, we'll just log it
          console.log(`View tracking request from IP: ${ipAddress}, User-Agent: ${userAgent}`);
          
          return await this.videoService.trackView(
            request.params.id,
            userId,
            request.body.playbackPosition,
            request.body.viewportFraction,
            request.body.duration,
            ipAddress,
            userAgent
          );
        });
        
        return reply.send();
      } catch (error) {
        console.error(error);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });
  }
}