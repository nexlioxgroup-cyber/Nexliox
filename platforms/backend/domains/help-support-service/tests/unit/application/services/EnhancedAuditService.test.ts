import { describe, it, expect, beforeEach } from '@jest/globals';
import { AuditServiceImpl } from '../../../../src/application/services/AuditServiceImpl';
import { SupportAudit, AuditAction } from '../../../../src/domain/models/SupportAudit';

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

describe('Enhanced AuditService', () => {
  let auditService: AuditServiceImpl;

  beforeEach(() => {
    // Reset mocks
    jest.clearAllMocks();
    
    // Create service with mock repository
    auditService = new AuditServiceImpl(mockSupportAuditRepository as any);
  });

  describe('logActionWithUserContext', () => {
    it('should log an audit action with enhanced user context', async () => {
      const auditData = {
        id: 'audit-id',
        ticketId: 'ticket-id',
        action: AuditAction.TICKET_CREATED,
        actorId: 'user-123',
        details: { 
          subject: 'Test Ticket',
          userContext: {
            email: 'user@example.com',
            name: 'Test User',
            role: 'agent',
            ipAddress: '192.168.1.1',
            userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
          }
        },
        timestamp: new Date()
      };

      mockSupportAuditRepository.create.mockResolvedValueOnce(auditData);

      const audit = await auditService.logAction(
        'ticket-id',
        AuditAction.TICKET_CREATED,
        'user-123',
        { 
          subject: 'Test Ticket',
          userContext: {
            email: 'user@example.com',
            name: 'Test User',
            role: 'agent',
            ipAddress: '192.168.1.1',
            userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
          }
        }
      );

      expect(audit).toEqual(auditData);
      expect(mockSupportAuditRepository.create).toHaveBeenCalledWith({
        ticketId: 'ticket-id',
        action: AuditAction.TICKET_CREATED,
        actorId: 'user-123',
        details: { 
          subject: 'Test Ticket',
          userContext: {
            email: 'user@example.com',
            name: 'Test User',
            role: 'agent',
            ipAddress: '192.168.1.1',
            userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
          }
        }
      });
    });
  });

  describe('getAuditLogsWithUserContext', () => {
    it('should retrieve audit logs with user context information', async () => {
      const auditLogs = [
        {
          id: 'audit-id-1',
          ticketId: 'ticket-id',
          action: AuditAction.TICKET_CREATED,
          actorId: 'user-123',
          details: { 
            subject: 'Test Ticket',
            userContext: {
              email: 'user@example.com',
              name: 'Test User',
              role: 'agent',
              ipAddress: '192.168.1.1',
              userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
            }
          },
          timestamp: new Date()
        }
      ];

      mockSupportAuditRepository.findByActorId.mockResolvedValueOnce(auditLogs);

      const result = await auditService.getAuditLogsByActorId('user-123');

      expect(result).toEqual(auditLogs);
      expect(result[0].details).toHaveProperty('userContext');
      expect(result[0].details.userContext).toEqual({
        email: 'user@example.com',
        name: 'Test User',
        role: 'agent',
        ipAddress: '192.168.1.1',
        userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      });
    });
  });

  describe('exportAuditLogsWithUserContext', () => {
    it('should export audit logs with user context as JSON string', async () => {
      const auditLogs = [
        {
          id: 'audit-id-1',
          ticketId: 'ticket-id-1',
          action: AuditAction.TICKET_CREATED,
          actorId: 'user-123',
          details: { 
            subject: 'Test Ticket 1',
            userContext: {
              email: 'user@example.com',
              name: 'Test User',
              role: 'agent',
              ipAddress: '192.168.1.1',
              userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
            }
          },
          timestamp: new Date('2023-01-15T00:00:00.000Z')
        }
      ];

      mockSupportAuditRepository.findByActorId.mockResolvedValueOnce(auditLogs);

      const result = await auditService.exportAuditLogs('user-123');

      expect(typeof result).toBe('string');
      const parsedResult = JSON.parse(result);
      expect(parsedResult).toEqual([
        {
          id: 'audit-id-1',
          ticketId: 'ticket-id-1',
          action: 'ticket.created',
          actorId: 'user-123',
          details: { 
            subject: 'Test Ticket 1',
            userContext: {
              email: 'user@example.com',
              name: 'Test User',
              role: 'agent',
              ipAddress: '192.168.1.1',
              userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
            }
          },
          timestamp: '2023-01-15T00:00:00.000Z'
        }
      ]);
    });
  });
});