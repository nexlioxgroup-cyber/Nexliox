import { Pool } from 'pg';
import { SupportAuditRepositoryImpl } from '../../../src/infrastructure/repositories/SupportAuditRepositoryImpl';
import { SupportAudit, AuditAction } from '../../../src/domain/models/SupportAudit';

// Mock the pg Pool
const mockQuery = jest.fn();
const mockPool = {
  query: mockQuery
} as unknown as Pool;

describe('SupportAuditRepositoryImpl', () => {
  let auditRepository: SupportAuditRepositoryImpl;

  beforeEach(() => {
    // Clear all mocks before each test
    jest.clearAllMocks();
    
    // Create a new instance of the repository with mock pool
    auditRepository = new SupportAuditRepositoryImpl(mockPool);
  });

  describe('create', () => {
    it('should create a new audit log entry', async () => {
      // Arrange
      const auditData = {
        ticketId: 'ticket-123',
        action: AuditAction.TICKET_CREATED,
        actorId: 'user-456',
        details: { subject: 'Test Ticket', channelId: 'in_app' }
      };
      
      const expectedResult = {
        id: 'audit-789',
        ticket_id: 'ticket-123',
        action: 'ticket.created',
        actor_id: 'user-456',
        details: JSON.stringify({ subject: 'Test Ticket', channelId: 'in_app' }),
        timestamp: new Date()
      };
      
      mockQuery.mockResolvedValue({ rows: [expectedResult] });

      // Act
      const result = await auditRepository.create(auditData);

      // Assert
      expect(result).toEqual({
        id: 'audit-789',
        ticketId: 'ticket-123',
        action: AuditAction.TICKET_CREATED,
        actorId: 'user-456',
        details: { subject: 'Test Ticket', channelId: 'in_app' },
        timestamp: expectedResult.timestamp
      });
      
      expect(mockQuery).toHaveBeenCalledWith(
        expect.stringContaining('INSERT INTO support_audit'),
        [
          auditData.ticketId,
          auditData.action,
          auditData.actorId,
          JSON.stringify(auditData.details)
        ]
      );
    });
  });

  describe('findById', () => {
    it('should return an audit log entry when found', async () => {
      // Arrange
      const auditId = 'audit-789';
      const dbResult = {
        id: auditId,
        ticket_id: 'ticket-123',
        action: 'ticket.created',
        actor_id: 'user-456',
        details: JSON.stringify({ subject: 'Test Ticket', channelId: 'in_app' }),
        timestamp: new Date()
      };
      
      mockQuery.mockResolvedValue({ rows: [dbResult] });

      // Act
      const result = await auditRepository.findById(auditId);

      // Assert
      expect(result).toEqual({
        id: auditId,
        ticketId: 'ticket-123',
        action: AuditAction.TICKET_CREATED,
        actorId: 'user-456',
        details: { subject: 'Test Ticket', channelId: 'in_app' },
        timestamp: dbResult.timestamp
      });
      
      expect(mockQuery).toHaveBeenCalledWith(
        'SELECT * FROM support_audit WHERE id = $1',
        [auditId]
      );
    });

    it('should return null when audit log entry is not found', async () => {
      // Arrange
      const auditId = 'non-existent-audit';
      mockQuery.mockResolvedValue({ rows: [] });

      // Act
      const result = await auditRepository.findById(auditId);

      // Assert
      expect(result).toBeNull();
      expect(mockQuery).toHaveBeenCalledWith(
        'SELECT * FROM support_audit WHERE id = $1',
        [auditId]
      );
    });
  });

  describe('findByTicketId', () => {
    it('should return audit log entries for a ticket', async () => {
      // Arrange
      const ticketId = 'ticket-123';
      const dbResults = [
        {
          id: 'audit-789',
          ticket_id: ticketId,
          action: 'ticket.created',
          actor_id: 'user-456',
          details: JSON.stringify({ subject: 'Test Ticket', channelId: 'in_app' }),
          timestamp: new Date()
        },
        {
          id: 'audit-101',
          ticket_id: ticketId,
          action: 'ticket.updated',
          actor_id: 'agent-202',
          details: JSON.stringify({ priority: 'high' }),
          timestamp: new Date()
        }
      ];
      
      mockQuery.mockResolvedValue({ rows: dbResults });

      // Act
      const result = await auditRepository.findByTicketId(ticketId);

      // Assert
      expect(result).toHaveLength(2);
      expect(result[0].ticketId).toBe(ticketId);
      expect(result[1].ticketId).toBe(ticketId);
      expect(result[0].action).toBe(AuditAction.TICKET_CREATED);
      expect(result[1].action).toBe(AuditAction.TICKET_UPDATED);
      
      expect(mockQuery).toHaveBeenCalledWith(
        'SELECT * FROM support_audit WHERE ticket_id = $1 ORDER BY timestamp ASC',
        [ticketId]
      );
    });
  });

  describe('findByActorId', () => {
    it('should return audit log entries for an actor', async () => {
      // Arrange
      const actorId = 'user-456';
      const dbResults = [
        {
          id: 'audit-789',
          ticket_id: 'ticket-123',
          action: 'ticket.created',
          actor_id: actorId,
          details: JSON.stringify({ subject: 'Test Ticket', channelId: 'in_app' }),
          timestamp: new Date()
        },
        {
          id: 'audit-101',
          ticket_id: 'ticket-456',
          action: 'comment.added',
          actor_id: actorId,
          details: JSON.stringify({ isInternal: false }),
          timestamp: new Date()
        }
      ];
      
      mockQuery.mockResolvedValue({ rows: dbResults });

      // Act
      const result = await auditRepository.findByActorId(actorId);

      // Assert
      expect(result).toHaveLength(2);
      expect(result[0].actorId).toBe(actorId);
      expect(result[1].actorId).toBe(actorId);
      
      expect(mockQuery).toHaveBeenCalledWith(
        'SELECT * FROM support_audit WHERE actor_id = $1 ORDER BY timestamp DESC',
        [actorId]
      );
    });
  });

  describe('findByAction', () => {
    it('should return audit log entries for an action', async () => {
      // Arrange
      const action = AuditAction.TICKET_CREATED;
      const dbResults = [
        {
          id: 'audit-789',
          ticket_id: 'ticket-123',
          action: 'ticket.created',
          actor_id: 'user-456',
          details: JSON.stringify({ subject: 'Test Ticket 1', channelId: 'in_app' }),
          timestamp: new Date()
        },
        {
          id: 'audit-101',
          ticket_id: 'ticket-456',
          action: 'ticket.created',
          actor_id: 'user-789',
          details: JSON.stringify({ subject: 'Test Ticket 2', channelId: 'email' }),
          timestamp: new Date()
        }
      ];
      
      mockQuery.mockResolvedValue({ rows: dbResults });

      // Act
      const result = await auditRepository.findByAction(action);

      // Assert
      expect(result).toHaveLength(2);
      expect(result[0].action).toBe(action);
      expect(result[1].action).toBe(action);
      
      expect(mockQuery).toHaveBeenCalledWith(
        'SELECT * FROM support_audit WHERE action = $1 ORDER BY timestamp DESC',
        [action]
      );
    });
  });
});