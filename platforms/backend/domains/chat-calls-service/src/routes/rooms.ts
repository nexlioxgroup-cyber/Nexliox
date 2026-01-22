import { FastifyInstance } from 'fastify';
import { ServiceFactory } from '../../infrastructure/factories/ServiceFactory';
import { RoomController } from '../controllers/RoomController';

export async function roomsRoutes(server: FastifyInstance) {
  const factory = ServiceFactory.getInstance();
  const roomRepo = factory.createRoomRepository();
  const roomService = factory.createRoomService(roomRepo);
  const controller = new RoomController(roomService);
  controller.registerRoutes(server);

  // surfaced rooms endpoint
  server.get('/rooms/surfaced', async (req, reply) => {
    try {
      const surf = (global as any).__surfacingService as any;
      const surfaced = surf ? surf.getSurfaced() : [];
      return { surfaced };
    } catch (err) {
      return reply.code(500).send({ error: 'Failed to get surfaced rooms' });
    }
  });
}
