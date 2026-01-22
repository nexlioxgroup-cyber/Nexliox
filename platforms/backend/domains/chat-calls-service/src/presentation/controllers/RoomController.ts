import { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { RoomService } from '../../application/services/RoomService';

export class RoomController {
  private roomService: RoomService;

  constructor(roomService: RoomService) {
    this.roomService = roomService;
  }

  public registerRoutes(server: FastifyInstance) {
    server.post('/rooms', this.createRoom.bind(this));
    server.get('/rooms/active', this.getActiveRooms.bind(this));
    server.post('/rooms/:id/close', this.closeRoom.bind(this));
    server.post('/rooms/:id/invite', this.generateInvite.bind(this));
  }

  private async createRoom(request: FastifyRequest, reply: FastifyReply) {
    try {
      const body: any = request.body;
      const room = await this.roomService.createRoom({
        name: body.name,
        hostId: body.hostId,
        type: body.type,
        conversationId: body.conversationId,
        participants: body.participants || [],
        expiresAt: body.expiresAt ? new Date(body.expiresAt) : null,
        active: true,
        metadata: body.metadata || {},
        isOneTap: body.isOneTap || false,
        latitude: body.latitude,
        longitude: body.longitude,
        radius: body.radius,
      });
      reply.code(201).send(room);
    } catch (error) {
      reply.code(500).send({ error: 'Failed to create room' });
    }
  }

  private async getActiveRooms(request: FastifyRequest, reply: FastifyReply) {
    const { lat, lng, radius } = request.query as any;
    if (lat && lng && radius) {
      const rooms = await this.roomService.getActiveRoomsNearLocation(Number(lat), Number(lng), Number(radius));
      reply.send(rooms);
    } else {
      // Return all active rooms
      const rooms = await this.roomService.getActiveRoomsNearLocation(0, 0, 0); // this will return bounding box-less result if implemented otherwise use dedicated method
      reply.send(rooms);
    }
  }

  private async closeRoom(request: FastifyRequest, reply: FastifyReply) {
    const id = (request.params as any).id;
    const room = await this.roomService.closeRoom(id);
    if (room) reply.send(room);
    else reply.code(404).send({ error: 'Room not found' });
  }

  private async generateInvite(request: FastifyRequest, reply: FastifyReply) {
    const id = (request.params as any).id;
    const ttl = Number((request.query as any).ttl || 300);
    try {
      const token = await this.roomService.generateJoinToken(id, ttl);
      reply.send(token);
    } catch (error) {
      reply.code(500).send({ error: 'Failed to generate invite' });
    }
  }
}
