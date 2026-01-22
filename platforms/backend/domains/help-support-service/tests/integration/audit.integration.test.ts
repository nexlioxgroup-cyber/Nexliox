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
import { AuditController } from '../../src/presentation/controllers/AuditController';
import { EnhancedAuditService } from '../../src/application/services/EnhancedAuditService';
import { RBACService } from '../../src/infrastructure/security/RBACService';

// Import models
import { AuditAction } from '../../src/domain/models/SupportAudit';

// Mock the database pool for integration tests
jest.mock('pg', () => {
  const mPool = {
    query: jest.fn(),
    connect: jest.fn(),
    on: jest.fn()
  };
  return { Pool: jest.fn(() => mPool) };
});

describe('Audit API Integration Tests', () => {
  let app: any;
  let supportAuditRepository: SupportAuditRepositoryImpl;
  let auditService: EnhancedAuditService;
  let auditController: AuditController;

  beforeAll(() => {
    // Create Fastify app instance
    app = fastify({ logger: false });
    
    // Create mock database pool
    const dbPool = new Pool() as any;
    
    // Create repositories
    const ticketRepository = new TicketRepositoryImpl(dbPool);
    const ticketCommentRepository = new TicketCommentRepositoryImpl(dbPool);
    const slaPolicyRepository = new SLAPolicyRepositoryImpl(dbPool);
    supportAuditRepository = new SupportAuditRepositoryImpl(dbPool);
    
    // Create services
    const helpSupportService = new HelpSupportServiceImpl(
      ticketRepository,
      ticketCommentRepository,
      slaPolicyRepository,
      supportAuditRepository
    );
    
    auditService = new EnhancedAuditService(supportAuditRepository);
    
    // Create security components
    const rbacService = new RBACService();
    
    // Create controllers
    auditController = new AuditController(auditService);
    
    // Register RBAC service with Fastify instance
    app.decorate('rbacService', rbacService);
    
    // Register routes
    auditController.registerRoutes(app);
  });

  describe('GET /support/audit/tickets/:ticketId', () => {
    it('should retrieve audit logs for a ticket', async () => {
      // Arrange
      const ticketId = 'ticket-123';
      const auditLogs = [
        {
          id: 'audit-456',
          ticketId,
          action: AuditAction.TICKET_CREATED,
          actorId: 'user-789',
          details: { subject: 'Test Ticket', channelId: 'in_app' },
          timestamp: new Date()
        },
        {
          id: 'audit-101',
          ticketId,
          action: AuditAction.TICKET_UPDATED,
          actorId: 'agent-202',
          details: { priority: 'high' },
          timestamp: new Date()
        }
      ];
      
      // Mock repository response
      (supportAuditRepository.findByTicketId as jest.Mock).mockResolvedValue(auditLogs);

      // Act
      const response = await app.inject({
        method: 'GET',
        url: `/support/audit/tickets/${ticketId}`,
        headers: {
          'x-user-role': 'agent'
        }
      });

      // Assert
      expect(response.statusCode).toBe(200);
      const responseBody = JSON.parse(response.body);
      expect(responseBody.auditLogs).toHaveLength(2);
      expect(responseBody.auditLogs[0].action).toBe(AuditAction.TICKET_CREATED);
      expect(responseBody.auditLogs[1].action).toBe(AuditAction.TICKET_UPDATED);
    });
  });

  describe('GET /support/audit/actors/:actorId', () => {
    it('should retrieve audit logs for an actor', async () => {
      // Arrange
      const actorId = 'user-789';
      const auditLogs = [
        {
          id: 'audit-456',
          ticketId: 'ticket-123',
          action: AuditAction.TICKET_CREATED,
          actorId,
          details: { subject: 'Test Ticket 1', channelId: 'in_app' },
          timestamp: new Date()
        },
        {
          id: 'audit-789',
          ticketId: 'ticket-456',
          action: AuditAction.TICKET_CREATED,
          actorId,
          details: { subject: 'Test Ticket 2', channelId: 'email' },
          timestamp: new Date()
        }
      ];
      
      // Mock repository response
      (supportAuditRepository.findByActorId as jest.Mock).mockResolvedValue(auditLogs);

      // Act
      const response = await app.inject({
        method: 'GET',
        url: `/support/audit/actors/${actorId}`,
        headers: {
          'x-user-role': 'supervisor'
        }
      });

      // Assert
      expect(response.statusCode).toBe(200);
      const responseBody = JSON.parse(response.body);
      expect(responseBody.auditLogs).toHaveLength(2);
      expect(responseBody.auditLogs[0].actorId).toBe(actorId);
      expect(responseBody.auditLogs[1].actorId).toBe(actorId);
    });
  });

  describe('GET /support/audit/actions/:action', () => {
    it('should retrieve audit logs for an action', async () => {
      // Arrange
      const action = AuditAction.TICKET_CREATED;
      const auditLogs = [
        {
          id: 'audit-456',
          ticketId: 'ticket-123',
          action,
          actorId: 'user-789',
          details: { subject: 'Test Ticket 1', channelId: 'in_app' },
          timestamp: new Date()
        },
        {
          id: 'audit-789',
          ticketId: 'ticket-456',
          action,
          actorId: 'user-101',
          details: { subject: 'Test Ticket 2', channelId: 'email' },
          timestamp: new Date()
        }
      ];
      
      // Mock repository response
      (supportAuditRepository.findByAction as jest.Mock).mockResolvedValue(auditLogs);

      // Act
      const response = await app.inject({
        method: 'GET',
        url: `/support/audit/actions/${action}`,
        headers: {
          'x-user-role': 'supervisor'
        }
      });

      // Assert
      expect(response.statusCode).toBe(200);
      const responseBody = JSON.parse(response.body);
      expect(responseBody.auditLogs).toHaveLength(2);
      expect(responseBody.auditLogs[0].action).toBe(action);
      expect(responseBody.auditLogs[1].action).toBe(action);
    });
  });

  describe('POST /support/audit/export', () => {
    it('should export audit logs for admin users', async () => {
      // Arrange
      const exportData = {
        userId: 'admin-123'
      };
      
      const auditLogs = [
        {
          id: 'audit-456',
          ticketId: 'ticket-123',
          action: AuditAction.TICKET_CREATED,
          actorId: 'user-789',
          details: { subject: 'Test Ticket', channelId: 'in_app' },
          timestamp: new Date()
        }
      ];
      
      // Mock repository response
      (supportAuditRepository.findByActorId as jest.Mock).mockResolvedValue(auditLogs);

      // Act
      const response = await app.inject({
        method: 'POST',
        url: '/support/audit/export',
        payload: exportData,
        headers: {
          'x-user-role': 'admin'
        }
      });

      // Assert
      expect(response.statusCode).toBe(200);
      const responseBody = JSON.parse(response.body);
      expect(responseBody.exportData).toBeDefined();
    });

    it('should return 403 for non-admin users trying to export audit logs', async () => {
      // Arrange
      const exportData = {
        userId: 'user-123'
      };

      // Act
      const response = await app.inject({
        method: 'POST',
        url: '/support/audit/export',
        payload: exportData,
        headers: {
          'x-user-role': 'user'
        }
      });

      // Assert
      expect(response.statusCode).toBe(403);
    });
  });

  describe('DELETE /support/audit/tickets/:ticketId', () => {
    it('should delete audit logs for admin users', async () => {
      // Arrange
      const ticketId = 'ticket-123';
      
      // Mock repository response
      (supportAuditRepository.delete as jest.Mock).mockResolvedValue(undefined);

      // Act
      const response = await app.inject({
        method: 'DELETE',
        url: `/support/audit/tickets/${ticketId}`,
        headers: {
          'x-user-role': 'admin'
        }
      });

      // Assert
      expect(response.statusCode).toBe(200);
      const responseBody = JSON.parse(response.body);
      expect(responseBody.message).toBe('Audit logs deleted successfully');
    });

    it('should return 403 for non-admin users trying to delete audit logs', async () => {
      // Arrange
      const ticketId = 'ticket-123';

      // Act
      const response = await app.inject({
        method: 'DELETE',
        url: `/support/audit/tickets/${ticketId}`,
        headers: {
          'x-user-role': 'agent'
        }
      });

      // Assert
      expect(response.statusCode).toBe(403);
    });
  });
});