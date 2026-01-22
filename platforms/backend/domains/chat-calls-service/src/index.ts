import Fastify, { FastifyInstance } from 'fastify';
import fastifyCors from 'fastify-cors';
import fastifyHelmet from 'fastify-helmet';
import fastifyRateLimit from 'fastify-rate-limit';
import fastifyJWT from 'fastify-jwt';
import fastifySwagger from '@fastify/swagger';
import fastifySwaggerUi from '@fastify/swagger-ui';
import { config } from './config';
import { logger } from './utils/logger';
import { chatRoutes } from './routes/chat';
import { callRoutes } from './routes/call';
import { roomsRoutes } from './routes/rooms';
import { localEventBus } from './utils/LocalEventBus';
import { DebateManager } from './application/services/DebateManager';
import { CoWatchManager } from './application/services/CoWatchManager';
import { SurfacingService } from './application/services/SurfacingService';
import { ServiceFactory } from './infrastructure/factories/ServiceFactory';
import http from 'http';
import { Server as SocketIOServer } from 'socket.io';

// Create Fastify instance
const server: FastifyInstance = Fastify({
  logger: true,
});

// Create HTTP server for Socket.IO
const httpServer = http.createServer(server.server);

// Initialize Socket.IO server
const io = new SocketIOServer(httpServer, {
  cors: {
    origin: config.CORS_ORIGIN || '*',
    methods: ['GET', 'POST'],
  },
});

// Register plugins
server.register(fastifyCors, {
  origin: config.CORS_ORIGIN || '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization'],
});

server.register(fastifyHelmet);

server.register(fastifyRateLimit, {
  max: 100,
  timeWindow: '1 minute',
});

server.register(fastifyJWT, {
  secret: config.JWT_SECRET || 'default_secret',
});

// Swagger documentation
server.register(fastifySwagger, {
  swagger: {
    info: {
      title: 'Chat & Calls Service API',
      description: 'API for managing chat messages and voice/video calls in Nexliox',
      version: '1.0.0',
    },
    externalDocs: {
      url: 'https://docs.nexliox.com',
      description: 'Find more info here',
    },
  },
  exposeRoute: true,
  hideUntagged: true,
});

server.register(fastifySwaggerUi, {
  routePrefix: '/docs',
});

// Register routes
server.register(chatRoutes, { prefix: '/api/v1/chats' });
server.register(callRoutes, { prefix: '/api/v1/calls' });
server.register(roomsRoutes, { prefix: '/api/v1' });
const { moderationRoutes } = require('./routes/moderation');
server.register(moderationRoutes, { prefix: '/api/v1' });
const { skillSwapRoutes } = require('./routes/skillswap');
server.register(skillSwapRoutes, { prefix: '/api/v1' });

// Health check endpoint
server.get('/health', async (req, res) => {
  return { status: 'OK', timestamp: new Date().toISOString() };
});

// Forward room expiry events to connected clients
localEventBus.on('room.expired', (room) => {
  try {
    io.to(room.id).emit('room.expired', room);
    // Broadcast globally as fallback
    io.emit('room.expired', room);
    logger.info(`Room expired: ${room.id}`);
  } catch (err) {
    logger.error('Error emitting room.expired', err);
  }
});

// Socket.IO connection handling
io.on('connection', (socket) => {
  logger.info(`User connected: ${socket.id}`);

  socket.on('join-room', (roomId: string) => {
    socket.join(roomId);
    logger.info(`User ${socket.id} joined room ${roomId}`);
    try {
      const surf = (global as any).__surfacingService as SurfacingService | undefined;
      if (surf) {
        surf.recordActivity(roomId, 1);
      }
    } catch (err) {
      logger.error('Error recording join activity', err);
    }
  });

  socket.on('leave-room', (roomId: string) => {
    socket.leave(roomId);
    logger.info(`User ${socket.id} left room ${roomId}`);
  });

  socket.on('message', (data) => {
    // Broadcast message to all users in the room except sender
    socket.to(data.roomId).emit('message', data);
    logger.info(`Message sent to room ${data.roomId} by ${socket.id}`);
    try {
      const surf = (global as any).__surfacingService as SurfacingService | undefined;
      if (surf) {
        surf.recordActivity(data.roomId, 1);
      }
    } catch (err) {
      logger.error('Error recording message activity', err);
    }
  });

  socket.on('call-initiate', (data) => {
    // Forward call initiation to recipient
    socket.to(data.recipientId).emit('call-initiate', data);
    logger.info(`Call initiated from ${socket.id} to ${data.recipientId}`);
  });

  socket.on('call-answer', (data) => {
    // Forward call answer to caller
    socket.to(data.callerId).emit('call-answer', data);
    logger.info(`Call answered by ${socket.id} for call from ${data.callerId}`);
  });

  socket.on('call-hangup', (data) => {
    // Forward hangup to other party
    socket.to(data.otherPartyId).emit('call-hangup', data);
    logger.info(`Call hung up by ${socket.id}, notifying ${data.otherPartyId}`);
  });

  // Create a room (time-bound, debate, cowatch, hangout, skill-swap)
  socket.on('create-room', async (roomData) => {
    try {
      const factory = (await import('./infrastructure/factories/ServiceFactory')).ServiceFactory.getInstance();
      const roomRepo = factory.createRoomRepository();
      const roomService = factory.createRoomService(roomRepo);
      const room = await roomService.createRoom({
        name: roomData.name,
        hostId: roomData.hostId,
        type: roomData.type,
        conversationId: roomData.conversationId,
        participants: roomData.participants || [],
        expiresAt: roomData.expiresAt ? new Date(roomData.expiresAt) : null,
        active: true,
        metadata: roomData.metadata || {},
        isOneTap: roomData.isOneTap || false,
        latitude: roomData.latitude,
        longitude: roomData.longitude,
        radius: roomData.radius,
      });

      // Join the creator to the socket.io room
      socket.join(room.id);
      socket.emit('room.created', room);
      socket.to(room.id).emit('room.joined', { roomId: room.id, userId: room.hostId });

      // If the room is a co-watching room, register host with CoWatchManager
      if (room.type && typeof room.type === 'string' && room.type.toLowerCase().includes('co')) {
        try {
          const coWatchManager = (global as any).__coWatchManager as CoWatchManager | undefined;
          if (coWatchManager) {
            coWatchManager.setHost(room.id, room.hostId);
          }
        } catch (err) {
          logger.error('Failed to register co-watch host', err);
        }
      }

      logger.info(`Room created ${room.id} by ${socket.id}`);
    } catch (err) {
      logger.error('Error creating room', err);
      socket.emit('error', { message: 'Failed to create room' });
    }
  });

  socket.on('cowatch.play', (data: any) => {
    // data: { roomId, userId, position }
    try {
      const hostId = (global as any).__coWatchManager?.getHost(data.roomId);
      if (hostId && data.userId === hostId) {
        const st = (global as any).__coWatchManager.hostUpdate(data.roomId, data.userId, { position: data.position || 0, playing: true });
        io.to(data.roomId).emit('cowatch.state', { ...st, serverTime: Date.now() });
        try {
          const surf = (global as any).__surfacingService as SurfacingService | undefined;
          if (surf) {
            surf.recordActivity(data.roomId, 1);
          }
        } catch (err) {
          logger.error('Error recording cowatch activity', err);
        }
      } else {
        // Not host: send request to host to play
        io.to(data.roomId).emit('cowatch.request', { from: data.userId, action: 'play', position: data.position || 0 });
      }
    } catch (err) {
      logger.error('cowatch.play error', err);
    }
  });

  socket.on('cowatch.pause', (data: any) => {
    try {
      const hostId = (global as any).__coWatchManager?.getHost(data.roomId);
      if (hostId && data.userId === hostId) {
        const st = (global as any).__coWatchManager.hostUpdate(data.roomId, data.userId, { position: data.position || 0, playing: false });
        io.to(data.roomId).emit('cowatch.state', { ...st, serverTime: Date.now() });
        try {
          const surf = (global as any).__surfacingService as SurfacingService | undefined;
          if (surf) {
            surf.recordActivity(data.roomId, 1);
          }
        } catch (err) {
          logger.error('Error recording cowatch activity', err);
        }
      } else {
        io.to(data.roomId).emit('cowatch.request', { from: data.userId, action: 'pause', position: data.position || 0 });
      }
    } catch (err) {
      logger.error('cowatch.pause error', err);
    }
  });

  socket.on('cowatch.seek', (data: any) => {
    try {
      const hostId = (global as any).__coWatchManager?.getHost(data.roomId);
      if (hostId && data.userId === hostId) {
        const st = (global as any).__coWatchManager.hostUpdate(data.roomId, data.userId, { position: data.position || 0, playing: !!data.playing });
        io.to(data.roomId).emit('cowatch.state', { ...st, serverTime: Date.now() });
        try {
          const surf = (global as any).__surfacingService as SurfacingService | undefined;
          if (surf) {
            surf.recordActivity(data.roomId, 1);
          }
        } catch (err) {
          logger.error('Error recording cowatch activity', err);
        }
      } else {
        io.to(data.roomId).emit('cowatch.request', { from: data.userId, action: 'seek', position: data.position || 0 });
      }
    } catch (err) {
      logger.error('cowatch.seek error', err);
    }
  });

  // Debate controls
  socket.on('debate.start', (data) => {
    // data: { roomId, speakers: string[], turnDurationMs }
    debateManager.startDebate(data.roomId, data.speakers || [], data.turnDurationMs || 30000);
    socket.emit('debate.started', { roomId: data.roomId });
  });

  socket.on('debate.stop', (data) => {
    debateManager.stopDebate(data.roomId);
    socket.emit('debate.stopped', { roomId: data.roomId });
  });

  socket.on('one-tap-join', async (data: any) => {
    try {
      const factory = (await import('./infrastructure/factories/ServiceFactory')).ServiceFactory.getInstance();
      const roomRepo = factory.createRoomRepository();
      const roomService = factory.createRoomService(roomRepo);
      const ok = await roomService.validateJoinToken(data.roomId, data.token);
      if (ok) {
        socket.join(data.roomId);
        io.to(data.roomId).emit('room.joined', { roomId: data.roomId, userId: data.userId });
      } else {
        socket.emit('error', { message: 'Invalid or expired token' });
      }
    } catch (err) {
      socket.emit('error', { message: 'Failed to validate token' });
    }
  });

  // Client-side screenshot detection reporting
  socket.on('screenshot.report', async (data: any) => {
    // data: { roomId, userId, timestamp }
    logger.warn(`Screenshot reported in room ${data.roomId} by ${data.userId}`);
    try {
      const factory = (await import('./infrastructure/factories/ServiceFactory')).ServiceFactory.getInstance();
      const modRepo = factory.createModerationRepository();
      const modSvc = factory.createModerationService(modRepo);
      const alert = await modSvc.reportScreenshot(data.roomId, data.userId, { timestamp: data.timestamp || Date.now() });
      // notify host and room participants
      io.to(data.roomId).emit('screenshot.reported', { roomId: data.roomId, reportedBy: data.userId, alertId: alert.id });
    } catch (err) {
      logger.error('Error handling screenshot.report', err);
      socket.emit('error', { message: 'Failed to report screenshot' });
    }
  });

  socket.on('disconnect', () => {
    logger.info(`User disconnected: ${socket.id}`);
  });
});

// Setup debate manager and wire events
const debateManager = new DebateManager();
debateManager.on('debate.turn.started', (payload) => {
  io.to(payload.roomId).emit('debate.turn.started', payload);
});
debateManager.on('debate.turn.ended', (payload) => {
  io.to(payload.roomId).emit('debate.turn.ended', payload);
});

// Setup CoWatchManager and periodic authoritative state broadcasts (drift correction)
const coWatchManager = new CoWatchManager();
// expose to other modules (e.g., create-room handler)
(global as any).__coWatchManager = coWatchManager;

// Setup SurfacingService for trending rooms
const factory = ServiceFactory.getInstance();
const surfacingService = new SurfacingService(factory.getRedisClient());
(global as any).__surfacingService = surfacingService;

// periodic compute
setInterval(async () => {
  try {
    await surfacingService.computeTrending(20);
    // emit update so other systems can react
    localEventBus.emit('rooms.surfaced.updated', surfacingService.getSurfaced());
  } catch (err) {
    logger.error('Error computing surfaced rooms', err);
  }
}, 60 * 1000); // every 60s

setInterval(() => {
  try {
    const sessions = coWatchManager.getSessions();
    for (const s of sessions) {
      if (s.state) {
        io.to(s.roomId).emit('cowatch.state', { ...s.state, serverTime: Date.now() });
      }
    }
  } catch (err) {
    logger.error('Error broadcasting co-watch states', err);
  }
}, 5000); // every 5s

declare global {
  interface Window {
    io?: any;
  }
}

// Start the server
const start = async () => {
  try {
    await httpServer.listen({ port: config.PORT || 3006, host: '0.0.0.0' });
    logger.info(`Chat & Calls Service running on port ${config.PORT || 3006}`);
  } catch (err) {
    logger.error('Error starting Chat & Calls Service:', err);
    process.exit(1);
  }
};

start();

export { server };