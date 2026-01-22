import { describe, it, expect, beforeEach, afterEach } from '@jest/globals';
import { Pool } from 'pg';

import { HelpSupportServiceImpl } from '../../src/application/services/HelpSupportServiceImpl';
import { TicketRepositoryImpl } from '../../src/infrastructure/repositories/TicketRepositoryImpl';
import { TicketCommentRepositoryImpl } from '../../src/infrastructure/repositories/TicketCommentRepositoryImpl';
import { SLAPolicyRepositoryImpl } from '../../src/infrastructure/repositories/SLAPolicyRepositoryImpl';
import { SupportAuditRepositoryImpl } from '../../src/infrastructure/repositories/SupportAuditRepositoryImpl';

import { Ticket, TicketStatus, TicketPriority, TicketChannel } from '../../src/domain/models/Ticket';
import { TicketComment } from '../../src/domain/models/TicketComment';
import { SLAPolicy, SLATier } from '../../src/domain/models/SLAPolicy';

// Mock database
const mockQuery = jest.fn();
const mockPool = {
  query: mockQuery,
  connect: jest.fn(),
  end: jest.fn()
};

jest.mock('pg', () => {
  return {
    Pool: jest.fn(() => mockPool)
  };
});

describe('HelpSupportService Integration', () => {
  let helpSupportService: HelpSupportServiceImpl;
  let ticketRepository: TicketRepositoryImpl;
  let ticketCommentRepository: TicketCommentRepositoryImpl;
  let slaPolicyRepository: SLAPolicyRepositoryImpl;
  let supportAuditRepository: SupportAuditRepositoryImpl;

  beforeEach(() => {
    // Initialize repositories with mock database
    const dbPool = new Pool();
    ticketRepository = new TicketRepositoryImpl(dbPool);
    ticketCommentRepository = new TicketCommentRepositoryImpl(dbPool);
    slaPolicyRepository = new SLAPolicyRepositoryImpl(dbPool);
    supportAuditRepository = new SupportAuditRepositoryImpl(dbPool);
    
    // Initialize service
    helpSupportService = new HelpSupportServiceImpl(
      ticketRepository,
      ticketCommentRepository,
      slaPolicyRepository,
      supportAuditRepository
    );
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('Ticket Management', () => {
    it('should create a new ticket', async () => {
      const mockTicket: Ticket = {
        id: 'ticket-123',
        userId: 'user-456',
        subject: 'Test Ticket',
        body: 'This is a test ticket',
        status: TicketStatus.OPEN,
        priority: TicketPriority.MEDIUM,
        channelId: TicketChannel.IN_APP,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockQuery.mockResolvedValueOnce({
        rows: [mockTicket],
        rowCount: 1
      });

      const ticket = await helpSupportService.createTicket(
        'user-456',
        'Test Ticket',
        'This is a test ticket',
        TicketChannel.IN_APP
      );

      expect(ticket).toEqual(mockTicket);
      expect(mockQuery).toHaveBeenCalledWith(
        expect.stringContaining('INSERT INTO tickets'),
        expect.arrayContaining(['user-456', 'Test Ticket', 'This is a test ticket', 'open', 'medium', 'in_app'])
      );
    });
  });
});