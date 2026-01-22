import { describe, it, expect, beforeEach } from '@jest/globals';
import { AuditServiceImpl } from '../../src/application/services/AuditServiceImpl';
import { SupportAudit, AuditAction } from '../../src/domain/models/SupportAudit';

// Mock repository
const mockSupportAuditRepository = {
  create: jest.fn(),
  findById: jest.fn(),
  findByTicketId: jest.fn(),
  findByActorId: jest.fn(),
  findByAction: jest.fn(),
  findByDateRange: jest.fn(),
  delete: jest.fn()
};

describe('AuditService', () => {
  let auditService: AuditServiceImpl;

  beforeEach(() => {
    // Reset mocks
    jest.clearAllMocks();
    
    // Create service with mock repository
    auditService = new AuditServiceImpl(mockSupportAuditRepository as any);
  });

  describe('logAction', () => {
    it('should log an audit action', async () => {
      const auditData = {
        id: 'audit-id',
        ticketId: 'ticket-id',
        action: AuditAction.TICKET_CREATED,
        actorId: 'actor-id',
        details: { subject: 'Test Ticket' },
        timestamp: new Date()
      };

      mockSupportAuditRepository.create.mockResolvedValueOnce(auditData);

      const audit = await auditService.logAction(
        'ticket-id',
        AuditAction.TICKET_CREATED,
        'actor-id',
        { subject: 'Test Ticket' }
      );

      expect(audit).toEqual(auditData);
      expect(mockSupportAuditRepository.create).toHaveBeenCalledWith({
        ticketId: 'ticket-id',
        action: AuditAction.TICKET_CREATED,
        actorId: 'actor-id',
        details: { subject: 'Test Ticket' }
      });
    });
  });

  describe('getAuditLogsByTicketId', () => {
    it('should retrieve audit logs by ticket ID', async () => {
      const auditLogs = [
        {
          id: 'audit-id-1',
          ticketId: 'ticket-id',
          action: AuditAction.TICKET_CREATED,
          actorId: 'actor-id',
          details: { subject: 'Test Ticket' },
          timestamp: new Date()
        },
        {
          id: 'audit-id-2',
          ticketId: 'ticket-id',
          action: AuditAction.TICKET_UPDATED,
          actorId: 'actor-id',
          details: { status: 'open' },
          timestamp: new Date()
        }
      ];

      mockSupportAuditRepository.findByTicketId.mockResolvedValueOnce(auditLogs);

      const result = await auditService.getAuditLogsByTicketId('ticket-id');

      expect(result).toEqual(auditLogs);
      expect(mockSupportAuditRepository.findByTicketId).toHaveBeenCalledWith('ticket-id');
    });
  });

  describe('getAuditLogsByActorId', () => {
    it('should retrieve audit logs by actor ID', async () => {
      const auditLogs = [
        {
          id: 'audit-id-1',
          ticketId: 'ticket-id-1',
          action: AuditAction.TICKET_CREATED,
          actorId: 'actor-id',
          details: { subject: 'Test Ticket 1' },
          timestamp: new Date()
        },
        {
          id: 'audit-id-2',
          ticketId: 'ticket-id-2',
          action: AuditAction.TICKET_CREATED,
          actorId: 'actor-id',
          details: { subject: 'Test Ticket 2' },
          timestamp: new Date()
        }
      ];

      mockSupportAuditRepository.findByActorId.mockResolvedValueOnce(auditLogs);

      const result = await auditService.getAuditLogsByActorId('actor-id');

      expect(result).toEqual(auditLogs);
      expect(mockSupportAuditRepository.findByActorId).toHaveBeenCalledWith('actor-id');
    });
  });

  describe('getAuditLogsByAction', () => {
    it('should retrieve audit logs by action', async () => {
      const auditLogs = [
        {
          id: 'audit-id-1',
          ticketId: 'ticket-id-1',
          action: AuditAction.TICKET_CREATED,
          actorId: 'actor-id-1',
          details: { subject: 'Test Ticket 1' },
          timestamp: new Date()
        },
        {
          id: 'audit-id-2',
          ticketId: 'ticket-id-2',
          action: AuditAction.TICKET_CREATED,
          actorId: 'actor-id-2',
          details: { subject: 'Test Ticket 2' },
          timestamp: new Date()
        }
      ];

      mockSupportAuditRepository.findByAction.mockResolvedValueOnce(auditLogs);

      const result = await auditService.getAuditLogsByAction(AuditAction.TICKET_CREATED);

      expect(result).toEqual(auditLogs);
      expect(mockSupportAuditRepository.findByAction).toHaveBeenCalledWith(AuditAction.TICKET_CREATED);
    });
  });

  describe('getAuditLogsByDateRange', () => {
    it('should retrieve audit logs by date range', async () => {
      const fromDate = new Date('2023-01-01');
      const toDate = new Date('2023-01-31');
      
      const auditLogs = [
        {
          id: 'audit-id-1',
          ticketId: 'ticket-id-1',
          action: AuditAction.TICKET_CREATED,
          actorId: 'actor-id-1',
          details: { subject: 'Test Ticket 1' },
          timestamp: new Date('2023-01-15')
        }
      ];

      mockSupportAuditRepository.findByDateRange.mockResolvedValueOnce(auditLogs);

      const result = await auditService.getAuditLogsByDateRange(fromDate, toDate);

      expect(result).toEqual(auditLogs);
      expect(mockSupportAuditRepository.findByDateRange).toHaveBeenCalledWith(fromDate, toDate);
    });
  });

  describe('exportAuditLogs', () => {
    it('should export audit logs as JSON string', async () => {
      const auditLogs = [
        {
          id: 'audit-id-1',
          ticketId: 'ticket-id-1',
          action: AuditAction.TICKET_CREATED,
          actorId: 'actor-id-1',
          details: { subject: 'Test Ticket 1' },
          timestamp: new Date('2023-01-15T00:00:00.000Z')
        }
      ];

      mockSupportAuditRepository.findByActorId.mockResolvedValueOnce(auditLogs);

      const result = await auditService.exportAuditLogs('actor-id-1');

      expect(typeof result).toBe('string');
      const parsedResult = JSON.parse(result);
      expect(parsedResult).toEqual([
        {
          id: 'audit-id-1',
          ticketId: 'ticket-id-1',
          action: 'ticket.created',
          actorId: 'actor-id-1',
          details: { subject: 'Test Ticket 1' },
          timestamp: '2023-01-15T00:00:00.000Z'
        }
      ]);
    });
  });

  describe('deleteAuditLogs', () => {
    it('should log a warning when audit logs deletion is requested', async () => {
      // This test verifies that the deleteAuditLogs method logs a warning
      // In a production system, audit logs would be archived rather than deleted for compliance
      const consoleWarnSpy = jest.spyOn(console, 'warn').mockImplementation();

      await auditService.deleteAuditLogs('ticket-id');

      expect(consoleWarnSpy).toHaveBeenCalledWith(
        'Audit logs for ticket ticket-id requested for deletion. In a production system, these would be archived rather than deleted for compliance.'
      );

      consoleWarnSpy.mockRestore();
    });
  });
});