import fastify from 'fastify';
import { Pool } from 'pg';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

// Import application components
import { HelpSupportServiceImpl } from '../../src/application/services/HelpSupportServiceImpl';
import { TicketRepositoryImpl } from '../../src/infrastructure/repositories/TicketRepositoryImpl';
import { TicketCommentRepositoryImpl } from '../../src/infrastructure/repositories/TicketCommentRepositoryImpl';
import { SLAPolicyRepositoryImpl } from '../../src/infrastructure/repositories/SLAPolicyRepositoryImpl';
import { SupportAuditRepositoryImpl } from '../../src/infrastructure/repositories/SupportAuditRepositoryImpl';
import { HelpSupportController } from '../../src/presentation/controllers/HelpSupportController';
import { RBACService } from '../../src/infrastructure/security/RBACService';

// Import models
import { TicketStatus, TicketPriority, TicketChannel } from '../../src/domain/models/Ticket';

// Mock the database pool for integration tests
jest.mock('pg', () => {
  const mPool = {
    query: jest.fn(),
    connect: jest.fn(),
    on: jest.fn()
  };
  return { Pool: jest.fn(() => mPool) };
});

describe('Comment API Integration Tests', () => {
  let app: any;
  let ticketRepository: TicketRepositoryImpl;
  let ticketCommentRepository: TicketCommentRepositoryImpl;
  let helpSupportService: HelpSupportServiceImpl;
  let helpSupportController: HelpSupportController;

  beforeAll(() => {
    // Create Fastify app instance
    app = fastify({ logger: false });
    
    // Create mock database pool
    const dbPool = new Pool() as any;
    
    // Create repositories
    ticketRepository = new TicketRepositoryImpl(dbPool);
    ticketCommentRepository = new TicketCommentRepositoryImpl(dbPool);
    const slaPolicyRepository = new SLAPolicyRepositoryImpl(dbPool);
    const supportAuditRepository = new SupportAuditRepositoryImpl(dbPool);
    
    // Create services
    helpSupportService = new HelpSupportServiceImpl(
      ticketRepository,
      ticketCommentRepository,
      slaPolicyRepository,
      supportAuditRepository
    );
    
    // Create security components
    const rbacService = new RBACService();
    
    // Create controllers
    helpSupportController = new HelpSupportController(helpSupportService);
    
    // Register RBAC service with Fastify instance
    app.decorate('rbacService', rbacService);
    
    // Register routes
    helpSupportController.registerRoutes(app);
  });

  describe('POST /support/tickets/:ticketId/comments', () => {
    it('should add a comment to a ticket with valid data', async () => {
      // Arrange
      const ticketId = 'ticket-123';
      const commentData = {
        body: 'This is a test comment',
        isInternal: false
      };
      
      const ticket = {
        id: ticketId,
        userId: 'user-123',
        subject: 'Test Ticket',
        body: 'This is a test ticket',
        status: TicketStatus.OPEN,
        priority: TicketPriority.MEDIUM,
        channelId: TicketChannel.IN_APP,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      const createdComment = {
        id: 'comment-456',
        ticketId,
        authorId: 'user-123',
        body: 'This is a test comment',
        isInternal: false,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      // Mock repository responses
      (ticketRepository.findById as jest.Mock).mockResolvedValue(ticket);
      (ticketCommentRepository.create as jest.Mock).mockResolvedValue(createdComment);
      (ticketCommentRepository.findByTicketId as jest.Mock).mockResolvedValue([createdComment]);

      // Act
      const response = await app.inject({
        method: 'POST',
        url: `/support/tickets/${ticketId}/comments`,
        payload: commentData,
        headers: {
          'x-user-id': 'user-123',
          'x-user-role': 'user'
        }
      });

      // Assert
      expect(response.statusCode).toBe(201);
      const responseBody = JSON.parse(response.body);
      expect(responseBody.comment).toEqual(expect.objectContaining({
        id: 'comment-456',
        ticketId,
        body: 'This is a test comment'
      }));
    });

    it('should return 404 for comment on non-existent ticket', async () => {
      // Arrange
      const ticketId = 'non-existent-ticket';
      const commentData = {
        body: 'This is a test comment',
        isInternal: false
      };
      
      // Mock repository response
      (ticketRepository.findById as jest.Mock).mockResolvedValue(null);

      // Act
      const response = await app.inject({
        method: 'POST',
        url: `/support/tickets/${ticketId}/comments`,
        payload: commentData,
        headers: {
          'x-user-id': 'user-123',
          'x-user-role': 'user'
        }
      });

      // Assert
      expect(response.statusCode).toBe(404);
    });

    it('should return 400 for invalid comment data', async () => {
      // Arrange
      const ticketId = 'ticket-123';
      const invalidCommentData = {
        body: '' // Invalid empty body
      };
      
      const ticket = {
        id: ticketId,
        userId: 'user-123',
        subject: 'Test Ticket',
        body: 'This is a test ticket',
        status: TicketStatus.OPEN,
        priority: TicketPriority.MEDIUM,
        channelId: TicketChannel.IN_APP,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      // Mock repository response
      (ticketRepository.findById as jest.Mock).mockResolvedValue(ticket);

      // Act
      const response = await app.inject({
        method: 'POST',
        url: `/support/tickets/${ticketId}/comments`,
        payload: invalidCommentData,
        headers: {
          'x-user-id': 'user-123',
          'x-user-role': 'user'
        }
      });

      // Assert
      expect(response.statusCode).toBe(400);
      const responseBody = JSON.parse(response.body);
      expect(responseBody.error.code).toBe('VALIDATION_ERROR');
    });
  });

  describe('GET /support/tickets/:ticketId/comments', () => {
    it('should retrieve comments for a ticket', async () => {
      // Arrange
      const ticketId = 'ticket-123';
      const ticket = {
        id: ticketId,
        userId: 'user-123',
        subject: 'Test Ticket',
        body: 'This is a test ticket',
        status: TicketStatus.OPEN,
        priority: TicketPriority.MEDIUM,
        channelId: TicketChannel.IN_APP,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      const comments = [
        {
          id: 'comment-456',
          ticketId,
          authorId: 'user-123',
          body: 'This is the first comment',
          isInternal: false,
          createdAt: new Date(),
          updatedAt: new Date()
        },
        {
          id: 'comment-789',
          ticketId,
          authorId: 'agent-202',
          body: 'This is the second comment',
          isInternal: true,
          createdAt: new Date(),
          updatedAt: new Date()
        }
      ];
      
      // Mock repository responses
      (ticketRepository.findById as jest.Mock).mockResolvedValue(ticket);
      (ticketCommentRepository.findByTicketId as jest.Mock).mockResolvedValue(comments);

      // Act
      const response = await app.inject({
        method: 'GET',
        url: `/support/tickets/${ticketId}/comments`,
        headers: {
          'x-user-id': 'user-123',
          'x-user-role': 'user'
        }
      });

      // Assert
      expect(response.statusCode).toBe(200);
      const responseBody = JSON.parse(response.body);
      expect(responseBody.comments).toHaveLength(2);
      expect(responseBody.comments[0].id).toBe('comment-456');
      expect(responseBody.comments[1].id).toBe('comment-789');
    });

    it('should return 404 for comments on non-existent ticket', async () => {
      // Arrange
      const ticketId = 'non-existent-ticket';
      
      // Mock repository response
      (ticketRepository.findById as jest.Mock).mockResolvedValue(null);

      // Act
      const response = await app.inject({
        method: 'GET',
        url: `/support/tickets/${ticketId}/comments`,
        headers: {
          'x-user-id': 'user-123',
          'x-user-role': 'user'
        }
      });

      // Assert
      expect(response.statusCode).toBe(404);
    });
  });

  describe('PATCH /support/tickets/:ticketId/comments/:commentId', () => {
    it('should update a comment with valid data', async () => {
      // Arrange
      const ticketId = 'ticket-123';
      const commentId = 'comment-456';
      const updateData = {
        body: 'This is an updated comment'
      };
      
      const comment = {
        id: commentId,
        ticketId,
        authorId: 'user-123',
        body: 'Original comment',
        isInternal: false,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      const updatedComment = {
        ...comment,
        body: 'This is an updated comment',
        updatedAt: new Date()
      };
      
      // Mock repository responses
      (ticketCommentRepository.findById as jest.Mock).mockResolvedValue(comment);
      (ticketCommentRepository.update as jest.Mock).mockResolvedValue(updatedComment);

      // Act
      const response = await app.inject({
        method: 'PATCH',
        url: `/support/tickets/${ticketId}/comments/${commentId}`,
        payload: updateData,
        headers: {
          'x-user-id': 'user-123',
          'x-user-role': 'user'
        }
      });

      // Assert
      expect(response.statusCode).toBe(200);
      const responseBody = JSON.parse(response.body);
      expect(responseBody.comment.body).toBe('This is an updated comment');
    });

    it('should return 404 for updating non-existent comment', async () => {
      // Arrange
      const ticketId = 'ticket-123';
      const commentId = 'non-existent-comment';
      const updateData = {
        body: 'This is an updated comment'
      };
      
      // Mock repository response
      (ticketCommentRepository.findById as jest.Mock).mockResolvedValue(null);

      // Act
      const response = await app.inject({
        method: 'PATCH',
        url: `/support/tickets/${ticketId}/comments/${commentId}`,
        payload: updateData,
        headers: {
          'x-user-id': 'user-123',
          'x-user-role': 'user'
        }
      });

      // Assert
      expect(response.statusCode).toBe(404);
    });

    it('should return 400 for invalid update data', async () => {
      // Arrange
      const ticketId = 'ticket-123';
      const commentId = 'comment-456';
      const invalidUpdateData = {
        body: '' // Invalid empty body
      };
      
      const comment = {
        id: commentId,
        ticketId,
        authorId: 'user-123',
        body: 'Original comment',
        isInternal: false,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      // Mock repository response
      (ticketCommentRepository.findById as jest.Mock).mockResolvedValue(comment);

      // Act
      const response = await app.inject({
        method: 'PATCH',
        url: `/support/tickets/${ticketId}/comments/${commentId}`,
        payload: invalidUpdateData,
        headers: {
          'x-user-id': 'user-123',
          'x-user-role': 'user'
        }
      });

      // Assert
      expect(response.statusCode).toBe(400);
      const responseBody = JSON.parse(response.body);
      expect(responseBody.error.code).toBe('VALIDATION_ERROR');
    });
  });

  describe('DELETE /support/tickets/:ticketId/comments/:commentId', () => {
    it('should delete a comment', async () => {
      // Arrange
      const ticketId = 'ticket-123';
      const commentId = 'comment-456';
      
      const comment = {
        id: commentId,
        ticketId,
        authorId: 'user-123',
        body: 'This is a test comment',
        isInternal: false,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      // Mock repository responses
      (ticketCommentRepository.findById as jest.Mock).mockResolvedValue(comment);
      (ticketCommentRepository.delete as jest.Mock).mockResolvedValue(undefined);

      // Act
      const response = await app.inject({
        method: 'DELETE',
        url: `/support/tickets/${ticketId}/comments/${commentId}`,
        headers: {
          'x-user-id': 'user-123',
          'x-user-role': 'user'
        }
      });

      // Assert
      expect(response.statusCode).toBe(200);
      const responseBody = JSON.parse(response.body);
      expect(responseBody.message).toBe('Comment deleted successfully');
    });

    it('should return 404 for deleting non-existent comment', async () => {
      // Arrange
      const ticketId = 'ticket-123';
      const commentId = 'non-existent-comment';
      
      // Mock repository response
      (ticketCommentRepository.findById as jest.Mock).mockResolvedValue(null);

      // Act
      const response = await app.inject({
        method: 'DELETE',
        url: `/support/tickets/${ticketId}/comments/${commentId}`,
        headers: {
          'x-user-id': 'user-123',
          'x-user-role': 'user'
        }
      });

      // Assert
      expect(response.statusCode).toBe(404);
    });
  });
});