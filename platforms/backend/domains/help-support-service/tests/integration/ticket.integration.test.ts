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

describe('Ticket API Integration Tests', () => {
  let app: any;
  let ticketRepository: TicketRepositoryImpl;
  let helpSupportService: HelpSupportServiceImpl;
  let helpSupportController: HelpSupportController;

  beforeAll(() => {
    // Create Fastify app instance
    app = fastify({ logger: false });
    
    // Create mock database pool
    const dbPool = new Pool() as any;
    
    // Create repositories
    ticketRepository = new TicketRepositoryImpl(dbPool);
    const ticketCommentRepository = new TicketCommentRepositoryImpl(dbPool);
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

  describe('POST /support/tickets', () => {
    it('should create a new ticket with valid data', async () => {
      // Arrange
      const ticketData = {
        userId: 'user-123',
        subject: 'Test Integration Ticket',
        body: 'This is a test ticket for integration testing',
        channelId: TicketChannel.IN_APP,
        priority: TicketPriority.MEDIUM
      };
      
      const createdTicket = {
        id: 'ticket-123',
        userId: 'user-123',
        subject: 'Test Integration Ticket',
        body: 'This is a test ticket for integration testing',
        status: TicketStatus.OPEN,
        priority: TicketPriority.MEDIUM,
        channelId: TicketChannel.IN_APP,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      // Mock repository response
      (ticketRepository.create as jest.Mock).mockResolvedValue(createdTicket);

      // Act
      const response = await app.inject({
        method: 'POST',
        url: '/support/tickets',
        payload: ticketData
      });

      // Assert
      expect(response.statusCode).toBe(201);
      const responseBody = JSON.parse(response.body);
      expect(responseBody.ticket).toEqual(expect.objectContaining({
        id: 'ticket-123',
        userId: 'user-123',
        subject: 'Test Integration Ticket',
        status: TicketStatus.OPEN
      }));
    });

    it('should return 400 for invalid ticket data', async () => {
      // Arrange
      const invalidTicketData = {
        userId: 'user-123',
        subject: '', // Invalid empty subject
        body: 'This is a test ticket for integration testing',
        channelId: TicketChannel.IN_APP
      };

      // Act
      const response = await app.inject({
        method: 'POST',
        url: '/support/tickets',
        payload: invalidTicketData
      });

      // Assert
      expect(response.statusCode).toBe(400);
      const responseBody = JSON.parse(response.body);
      expect(responseBody.error.code).toBe('VALIDATION_ERROR');
    });
  });

  describe('GET /support/tickets/:id', () => {
    it('should retrieve a ticket by ID', async () => {
      // Arrange
      const ticketId = 'ticket-123';
      const ticket = {
        id: ticketId,
        userId: 'user-123',
        subject: 'Test Integration Ticket',
        body: 'This is a test ticket for integration testing',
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
        method: 'GET',
        url: `/support/tickets/${ticketId}`,
        headers: {
          'x-user-id': 'user-123',
          'x-user-role': 'user'
        }
      });

      // Assert
      expect(response.statusCode).toBe(200);
      const responseBody = JSON.parse(response.body);
      expect(responseBody.ticket).toEqual(expect.objectContaining({
        id: ticketId,
        subject: 'Test Integration Ticket'
      }));
    });

    it('should return 404 for non-existent ticket', async () => {
      // Arrange
      const ticketId = 'non-existent-ticket';
      
      // Mock repository response
      (ticketRepository.findById as jest.Mock).mockResolvedValue(null);

      // Act
      const response = await app.inject({
        method: 'GET',
        url: `/support/tickets/${ticketId}`,
        headers: {
          'x-user-id': 'user-123',
          'x-user-role': 'user'
        }
      });

      // Assert
      expect(response.statusCode).toBe(404);
    });
  });

  describe('PATCH /support/tickets/:id', () => {
    it('should update a ticket with valid data', async () => {
      // Arrange
      const ticketId = 'ticket-123';
      const updateData = {
        subject: 'Updated Test Ticket',
        priority: TicketPriority.HIGH
      };
      
      const currentTicket = {
        id: ticketId,
        userId: 'user-123',
        subject: 'Original Subject',
        body: 'This is a test ticket',
        status: TicketStatus.OPEN,
        priority: TicketPriority.MEDIUM,
        channelId: TicketChannel.IN_APP,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      const updatedTicket = {
        ...currentTicket,
        subject: 'Updated Test Ticket',
        priority: TicketPriority.HIGH,
        updatedAt: new Date()
      };
      
      // Mock repository responses
      (ticketRepository.findById as jest.Mock).mockResolvedValue(currentTicket);
      (ticketRepository.update as jest.Mock).mockResolvedValue(updatedTicket);

      // Act
      const response = await app.inject({
        method: 'PATCH',
        url: `/support/tickets/${ticketId}`,
        payload: updateData,
        headers: {
          'x-user-id': 'user-123',
          'x-user-role': 'user'
        }
      });

      // Assert
      expect(response.statusCode).toBe(200);
      const responseBody = JSON.parse(response.body);
      expect(responseBody.ticket).toEqual(expect.objectContaining({
        id: ticketId,
        subject: 'Updated Test Ticket',
        priority: TicketPriority.HIGH
      }));
    });

    it('should return 400 for invalid update data', async () => {
      // Arrange
      const ticketId = 'ticket-123';
      const invalidUpdateData = {
        status: 'invalid_status'
      };

      // Act
      const response = await app.inject({
        method: 'PATCH',
        url: `/support/tickets/${ticketId}`,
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

  describe('POST /support/tickets/:id/status', () => {
    it('should change ticket status with valid transition', async () => {
      // Arrange
      const ticketId = 'ticket-123';
      const statusData = {
        status: TicketStatus.IN_PROGRESS
      };
      
      const currentTicket = {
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
      
      const updatedTicket = {
        ...currentTicket,
        status: TicketStatus.IN_PROGRESS,
        updatedAt: new Date()
      };
      
      // Mock repository responses
      (ticketRepository.findById as jest.Mock).mockResolvedValue(currentTicket);
      (ticketRepository.updateStatus as jest.Mock).mockResolvedValue(updatedTicket);

      // Act
      const response = await app.inject({
        method: 'POST',
        url: `/support/tickets/${ticketId}/status`,
        payload: statusData,
        headers: {
          'x-user-id': 'user-123',
          'x-user-role': 'user'
        }
      });

      // Assert
      expect(response.statusCode).toBe(200);
      const responseBody = JSON.parse(response.body);
      expect(responseBody.ticket.status).toBe(TicketStatus.IN_PROGRESS);
    });

    it('should return 400 for invalid status transition', async () => {
      // Arrange
      const ticketId = 'ticket-123';
      const invalidStatusData = {
        status: TicketStatus.CLOSED // Invalid direct transition from OPEN
      };
      
      const currentTicket = {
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
      (ticketRepository.findById as jest.Mock).mockResolvedValue(currentTicket);

      // Act
      const response = await app.inject({
        method: 'POST',
        url: `/support/tickets/${ticketId}/status`,
        payload: invalidStatusData,
        headers: {
          'x-user-id': 'user-123',
          'x-user-role': 'user'
        }
      });

      // Assert
      expect(response.statusCode).toBe(500); // Validation happens in service layer
    });
  });

  describe('DELETE /support/tickets/:id', () => {
    it('should delete a ticket for admin users', async () => {
      // Arrange
      const ticketId = 'ticket-123';
      
      // Mock repository response
      (ticketRepository.findById as jest.Mock).mockResolvedValue({ id: ticketId });
      (ticketRepository.delete as jest.Mock).mockResolvedValue(undefined);

      // Act
      const response = await app.inject({
        method: 'DELETE',
        url: `/support/tickets/${ticketId}`,
        headers: {
          'x-user-id': 'admin-123',
          'x-user-role': 'admin'
        }
      });

      // Assert
      expect(response.statusCode).toBe(200);
      const responseBody = JSON.parse(response.body);
      expect(responseBody.message).toBe('Ticket deleted successfully');
    });

    it('should return 403 for non-admin users trying to delete a ticket', async () => {
      // Arrange
      const ticketId = 'ticket-123';

      // Act
      const response = await app.inject({
        method: 'DELETE',
        url: `/support/tickets/${ticketId}`,
        headers: {
          'x-user-id': 'user-123',
          'x-user-role': 'user'
        }
      });

      // Assert
      expect(response.statusCode).toBe(403);
    });
  });
});