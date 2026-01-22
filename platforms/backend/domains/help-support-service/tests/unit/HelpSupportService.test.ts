import { describe, it, expect, beforeEach } from '@jest/globals';
import { HelpSupportServiceImpl } from '../../src/application/services/HelpSupportServiceImpl';
import { Ticket, TicketStatus, TicketPriority, TicketChannel } from '../../src/domain/models/Ticket';
import { TicketComment } from '../../src/domain/models/TicketComment';
import { SLAPolicy, SLATier } from '../../src/domain/models/SLAPolicy';
import { SupportAudit } from '../../src/domain/models/SupportAudit';

// Mock repositories
const mockTicketRepository = {
  create: jest.fn(),
  findById: jest.fn(),
  findByUserId: jest.fn(),
  findByStatus: jest.fn(),
  findByPriority: jest.fn(),
  findByAssignee: jest.fn(),
  update: jest.fn(),
  delete: jest.fn(),
  findOpenTickets: jest.fn(),
  findEscalatedTickets: jest.fn(),
  updateStatus: jest.fn(),
  updatePriority: jest.fn(),
  assignTicket: jest.fn()
};

const mockTicketCommentRepository = {
  create: jest.fn(),
  findById: jest.fn(),
  findByTicketId: jest.fn(),
  findByAuthorId: jest.fn(),
  update: jest.fn(),
  delete: jest.fn(),
  findInternalComments: jest.fn(),
  findCustomerComments: jest.fn()
};

const mockSLAPolicyRepository = {
  create: jest.fn(),
  findById: jest.fn(),
  findByTier: jest.fn(),
  findAll: jest.fn(),
  update: jest.fn(),
  delete: jest.fn()
};

const mockSupportAuditRepository = {
  create: jest.fn(),
  findById: jest.fn(),
  findByTicketId: jest.fn(),
  findByActorId: jest.fn(),
  findByAction: jest.fn(),
  findByDateRange: jest.fn(),
  delete: jest.fn()
};

describe('HelpSupportService', () => {
  let helpSupportService: HelpSupportServiceImpl;

  beforeEach(() => {
    // Reset mocks
    jest.clearAllMocks();
    
    // Create service with mock repositories
    helpSupportService = new HelpSupportServiceImpl(
      mockTicketRepository as any,
      mockTicketCommentRepository as any,
      mockSLAPolicyRepository as any,
      mockSupportAuditRepository as any
    );
  });

  describe('createTicket', () => {
    it('should create a new ticket', async () => {
      const ticketData = {
        id: 'ticket-id',
        userId: 'user-id',
        subject: 'Test Ticket',
        body: 'This is a test ticket',
        status: TicketStatus.OPEN,
        priority: TicketPriority.MEDIUM,
        channelId: TicketChannel.IN_APP,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockTicketRepository.create.mockResolvedValueOnce(ticketData);
      mockSupportAuditRepository.create.mockResolvedValueOnce({});

      const ticket = await helpSupportService.createTicket(
        'user-id',
        'Test Ticket',
        'This is a test ticket',
        TicketChannel.IN_APP
      );

      expect(ticket).toEqual(ticketData);
      expect(mockTicketRepository.create).toHaveBeenCalledWith({
        userId: 'user-id',
        subject: 'Test Ticket',
        body: 'This is a test ticket',
        status: TicketStatus.OPEN,
        priority: TicketPriority.MEDIUM,
        channelId: TicketChannel.IN_APP
      });
    });
  });

  describe('getTicketById', () => {
    it('should retrieve a ticket by ID', async () => {
      const ticketData = {
        id: 'ticket-id',
        userId: 'user-id',
        subject: 'Test Ticket',
        body: 'This is a test ticket',
        status: TicketStatus.OPEN,
        priority: TicketPriority.MEDIUM,
        channelId: TicketChannel.IN_APP,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockTicketRepository.findById.mockResolvedValueOnce(ticketData);

      const ticket = await helpSupportService.getTicketById('ticket-id');

      expect(ticket).toEqual(ticketData);
      expect(mockTicketRepository.findById).toHaveBeenCalledWith('ticket-id');
    });
  });

  describe('updateTicket', () => {
    it('should update a ticket', async () => {
      const ticketData = {
        id: 'ticket-id',
        userId: 'user-id',
        subject: 'Updated Ticket',
        body: 'This is an updated ticket',
        status: TicketStatus.OPEN,
        priority: TicketPriority.HIGH,
        channelId: TicketChannel.IN_APP,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockTicketRepository.update.mockResolvedValueOnce(ticketData);

      const updates = {
        subject: 'Updated Ticket',
        body: 'This is an updated ticket',
        priority: TicketPriority.HIGH
      };

      const ticket = await helpSupportService.updateTicket('ticket-id', updates);

      expect(ticket).toEqual(ticketData);
      expect(mockTicketRepository.update).toHaveBeenCalledWith('ticket-id', updates);
    });
  });

  describe('deleteTicket', () => {
    it('should delete a ticket', async () => {
      mockTicketRepository.delete.mockResolvedValueOnce(undefined);
      mockSupportAuditRepository.create.mockResolvedValueOnce({});

      await helpSupportService.deleteTicket('ticket-id');

      expect(mockTicketRepository.delete).toHaveBeenCalledWith('ticket-id');
    });
  });

  describe('assignTicket', () => {
    it('should assign a ticket to an agent', async () => {
      const ticketData = {
        id: 'ticket-id',
        userId: 'user-id',
        subject: 'Test Ticket',
        body: 'This is a test ticket',
        status: TicketStatus.IN_PROGRESS,
        priority: TicketPriority.MEDIUM,
        assigneeId: 'agent-id',
        channelId: TicketChannel.IN_APP,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockTicketRepository.assignTicket.mockResolvedValueOnce(ticketData);
      mockSupportAuditRepository.create.mockResolvedValueOnce({});

      const ticket = await helpSupportService.assignTicket('ticket-id', 'agent-id');

      expect(ticket).toEqual(ticketData);
      expect(mockTicketRepository.assignTicket).toHaveBeenCalledWith('ticket-id', 'agent-id');
    });
  });

  describe('changeTicketStatus', () => {
    it('should change ticket status', async () => {
      const ticketData = {
        id: 'ticket-id',
        userId: 'user-id',
        subject: 'Test Ticket',
        body: 'This is a test ticket',
        status: TicketStatus.RESOLVED,
        priority: TicketPriority.MEDIUM,
        channelId: TicketChannel.IN_APP,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockTicketRepository.updateStatus.mockResolvedValueOnce(ticketData);
      mockSupportAuditRepository.create.mockResolvedValueOnce({});

      const ticket = await helpSupportService.changeTicketStatus('ticket-id', TicketStatus.RESOLVED);

      expect(ticket).toEqual(ticketData);
      expect(mockTicketRepository.updateStatus).toHaveBeenCalledWith('ticket-id', TicketStatus.RESOLVED);
    });
  });

  describe('changeTicketPriority', () => {
    it('should change ticket priority', async () => {
      const ticketData = {
        id: 'ticket-id',
        userId: 'user-id',
        subject: 'Test Ticket',
        body: 'This is a test ticket',
        status: TicketStatus.OPEN,
        priority: TicketPriority.HIGH,
        channelId: TicketChannel.IN_APP,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockTicketRepository.updatePriority.mockResolvedValueOnce(ticketData);
      mockSupportAuditRepository.create.mockResolvedValueOnce({});

      const ticket = await helpSupportService.changeTicketPriority('ticket-id', TicketPriority.HIGH);

      expect(ticket).toEqual(ticketData);
      expect(mockTicketRepository.updatePriority).toHaveBeenCalledWith('ticket-id', TicketPriority.HIGH);
    });
  });

  describe('addComment', () => {
    it('should add a comment to a ticket', async () => {
      const commentData = {
        id: 'comment-id',
        ticketId: 'ticket-id',
        authorId: 'author-id',
        body: 'This is a comment',
        isInternal: false,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockTicketCommentRepository.create.mockResolvedValueOnce(commentData);
      mockTicketCommentRepository.findByTicketId.mockResolvedValueOnce([]);
      mockTicketRepository.findById.mockResolvedValueOnce(null);
      mockSupportAuditRepository.create.mockResolvedValueOnce({});

      const comment = await helpSupportService.addComment(
        'ticket-id',
        'author-id',
        'This is a comment',
        false
      );

      expect(comment).toEqual(commentData);
      expect(mockTicketCommentRepository.create).toHaveBeenCalledWith({
        ticketId: 'ticket-id',
        authorId: 'author-id',
        body: 'This is a comment',
        isInternal: false
      });
    });
  });

  describe('updateComment', () => {
    it('should update a comment', async () => {
      const commentData = {
        id: 'comment-id',
        ticketId: 'ticket-id',
        authorId: 'author-id',
        body: 'This is an updated comment',
        isInternal: false,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockTicketCommentRepository.update.mockResolvedValueOnce(commentData);

      const updates = {
        body: 'This is an updated comment'
      };

      const comment = await helpSupportService.updateComment('comment-id', updates);

      expect(comment).toEqual(commentData);
      expect(mockTicketCommentRepository.update).toHaveBeenCalledWith('comment-id', updates);
    });
  });

  describe('deleteComment', () => {
    it('should delete a comment', async () => {
      mockTicketCommentRepository.delete.mockResolvedValueOnce(undefined);

      await helpSupportService.deleteComment('comment-id');

      expect(mockTicketCommentRepository.delete).toHaveBeenCalledWith('comment-id');
    });
  });

  describe('createSLAPolicy', () => {
    it('should create an SLA policy', async () => {
      const policyData = {
        id: 'policy-id',
        tier: SLATier.PREMIUM,
        responseTimeTarget: 60,
        resolutionTimeTarget: 24,
        queueId: 'queue-id',
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockSLAPolicyRepository.create.mockResolvedValueOnce(policyData);

      const policy = await helpSupportService.createSLAPolicy(
        SLATier.PREMIUM,
        60,
        24,
        'queue-id'
      );

      expect(policy).toEqual(policyData);
      expect(mockSLAPolicyRepository.create).toHaveBeenCalledWith({
        tier: SLATier.PREMIUM,
        responseTimeTarget: 60,
        resolutionTimeTarget: 24,
        queueId: 'queue-id'
      });
    });
  });

  describe('updateSLAPolicy', () => {
    it('should update an SLA policy', async () => {
      const policyData = {
        id: 'policy-id',
        tier: SLATier.PREMIUM,
        responseTimeTarget: 30,
        resolutionTimeTarget: 12,
        queueId: 'queue-id',
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockSLAPolicyRepository.update.mockResolvedValueOnce(policyData);

      const updates = {
        responseTimeTarget: 30,
        resolutionTimeTarget: 12
      };

      const policy = await helpSupportService.updateSLAPolicy('policy-id', updates);

      expect(policy).toEqual(policyData);
      expect(mockSLAPolicyRepository.update).toHaveBeenCalledWith('policy-id', updates);
    });
  });

  describe('deleteSLAPolicy', () => {
    it('should delete an SLA policy', async () => {
      mockSLAPolicyRepository.delete.mockResolvedValueOnce(undefined);

      await helpSupportService.deleteSLAPolicy('policy-id');

      expect(mockSLAPolicyRepository.delete).toHaveBeenCalledWith('policy-id');
    });
  });

  describe('escalateTicket', () => {
    it('should escalate a ticket', async () => {
      const ticketData = {
        id: 'ticket-id',
        userId: 'user-id',
        subject: 'Test Ticket',
        body: 'This is a test ticket',
        status: TicketStatus.ESCALATED,
        priority: TicketPriority.HIGH,
        channelId: TicketChannel.IN_APP,
        createdAt: new Date(),
        updatedAt: new Date()
      };

      mockTicketRepository.updateStatus.mockResolvedValueOnce(ticketData);
      mockSupportAuditRepository.create.mockResolvedValueOnce({});

      const ticket = await helpSupportService.escalateTicket('ticket-id');

      expect(ticket).toEqual(ticketData);
      expect(mockTicketRepository.updateStatus).toHaveBeenCalledWith('ticket-id', TicketStatus.ESCALATED);
    });
  });

  describe('closeTicket', () => {
    it('should close a ticket', async () => {
      const ticketData = {
        id: 'ticket-id',
        userId: 'user-id',
        subject: 'Test Ticket',
        body: 'This is a test ticket',
        status: TicketStatus.CLOSED,
        priority: TicketPriority.MEDIUM,
        channelId: TicketChannel.IN_APP,
        createdAt: new Date(),
        updatedAt: new Date(),
        closedAt: new Date()
      };

      mockTicketRepository.updateStatus.mockResolvedValueOnce(ticketData);
      mockSupportAuditRepository.create.mockResolvedValueOnce({});

      const ticket = await helpSupportService.closeTicket('ticket-id');

      expect(ticket).toEqual(ticketData);
      expect(mockTicketRepository.updateStatus).toHaveBeenCalledWith('ticket-id', TicketStatus.CLOSED);
    });
  });
});