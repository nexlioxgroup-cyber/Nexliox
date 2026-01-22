import { HelpSupportServiceImpl } from '../../../src/application/services/HelpSupportServiceImpl';
import { Ticket, TicketStatus, TicketPriority, TicketChannel } from '../../../src/domain/models/Ticket';
import { TicketComment } from '../../../src/domain/models/TicketComment';
import { SLAPolicy, SLATier } from '../../../src/domain/models/SLAPolicy';
import { SupportAudit, AuditAction } from '../../../src/domain/models/SupportAudit';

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

const mockAppealRepository = {
  create: jest.fn(),
  findById: jest.fn(),
  findByUserId: jest.fn(),
  findByStatus: jest.fn(),
  findByType: jest.fn(),
  findByOriginalActionId: jest.fn(),
  update: jest.fn(),
  delete: jest.fn(),
  findAll: jest.fn(),
  findByDateRange: jest.fn()
};

const mockHelpCircleRepository = {
  create: jest.fn(),
  findById: jest.fn(),
  findByName: jest.fn(),
  findByOwnerId: jest.fn(),
  findByMemberId: jest.fn(),
  findByLocation: jest.fn(),
  update: jest.fn(),
  delete: jest.fn(),
  addMember: jest.fn(),
  removeMember: jest.fn(),
  findAll: jest.fn()
};

// Mock metrics functions
jest.mock('../../../src/infrastructure/observability/metrics', () => ({
  recordTicketCreated: jest.fn(),
  recordTicketClosed: jest.fn(),
  recordTicketEscalated: jest.fn(),
  recordCommentAdded: jest.fn(),
  recordTicketResponseTime: jest.fn()
}));

describe('HelpSupportServiceImpl', () => {
  let helpSupportService: HelpSupportServiceImpl;

  beforeEach(() => {
    // Clear all mocks before each test
    jest.clearAllMocks();
    
    // Create a new instance of the service with mock repositories
    helpSupportService = new HelpSupportServiceImpl(
      mockTicketRepository as any,
      mockTicketCommentRepository as any,
      mockSLAPolicyRepository as any,
      mockSupportAuditRepository as any,
      mockAppealRepository as any,
      mockHelpCircleRepository as any
    );
  });

  describe('createTicket', () => {
    it('should create a new ticket with valid input', async () => {
      // Arrange
      const userId = 'user-123';
      const subject = 'Test Ticket';
      const body = 'This is a test ticket';
      const channelId = TicketChannel.IN_APP;
      const priority = TicketPriority.MEDIUM;
      
      const expectedTicket: Ticket = {
        id: 'ticket-123',
        userId,
        subject,
        body,
        status: TicketStatus.OPEN,
        priority,
        channelId,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      mockTicketRepository.create.mockResolvedValue(expectedTicket);
      mockSupportAuditRepository.create.mockResolvedValue({});

      // Act
      const result = await helpSupportService.createTicket(userId, subject, body, channelId, priority, undefined, undefined);

      // Assert
      expect(result).toEqual(expectedTicket);
      expect(mockTicketRepository.create).toHaveBeenCalledWith({
        userId,
        subject,
        body,
        status: TicketStatus.OPEN,
        priority,
        channelId
      });
      expect(mockSupportAuditRepository.create).toHaveBeenCalledWith({
        ticketId: expectedTicket.id,
        action: AuditAction.TICKET_CREATED,
        actorId: userId,
        details: { subject, channelId }
      });
    });

    it('should throw an error for invalid input', async () => {
      // Arrange
      const userId = 'user-123';
      const subject = ''; // Invalid empty subject
      const body = 'This is a test ticket';
      const channelId = TicketChannel.IN_APP;
      const priority = TicketPriority.MEDIUM;

      // Act & Assert
      await expect(helpSupportService.createTicket(userId, subject, body, channelId, priority, undefined, undefined))
        .rejects.toThrow('Ticket subject must be a non-empty string');
    });
  });

  describe('getTicketById', () => {
    it('should return a ticket when found', async () => {
      // Arrange
      const ticketId = 'ticket-123';
      const expectedTicket: Ticket = {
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
      
      mockTicketRepository.findById.mockResolvedValue(expectedTicket);

      // Act
      const result = await helpSupportService.getTicketById(ticketId);

      // Assert
      expect(result).toEqual(expectedTicket);
      expect(mockTicketRepository.findById).toHaveBeenCalledWith(ticketId);
    });

    it('should return null when ticket is not found', async () => {
      // Arrange
      const ticketId = 'non-existent-ticket';
      mockTicketRepository.findById.mockResolvedValue(null);

      // Act
      const result = await helpSupportService.getTicketById(ticketId);

      // Assert
      expect(result).toBeNull();
    });
  });

  describe('updateTicket', () => {
    it('should update a ticket with valid input', async () => {
      // Arrange
      const ticketId = 'ticket-123';
      const updates = { subject: 'Updated Subject', priority: TicketPriority.HIGH };
      
      const currentTicket: Ticket = {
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
      
      const updatedTicket: Ticket = {
        ...currentTicket,
        ...updates,
        updatedAt: new Date()
      };
      
      mockTicketRepository.findById.mockResolvedValue(currentTicket);
      mockTicketRepository.update.mockResolvedValue(updatedTicket);
      mockSupportAuditRepository.create.mockResolvedValue({});

      // Act
      const result = await helpSupportService.updateTicket(ticketId, updates);

      // Assert
      expect(result).toEqual(updatedTicket);
      expect(mockTicketRepository.update).toHaveBeenCalledWith(ticketId, updates);
      expect(mockSupportAuditRepository.create).toHaveBeenCalledWith({
        ticketId,
        action: AuditAction.TICKET_UPDATED,
        actorId: 'system',
        details: updates
      });
    });

    it('should throw an error when ticket is not found', async () => {
      // Arrange
      const ticketId = 'non-existent-ticket';
      const updates = { subject: 'Updated Subject' };
      
      mockTicketRepository.findById.mockResolvedValue(null);

      // Act & Assert
      await expect(helpSupportService.updateTicket(ticketId, updates))
        .rejects.toThrow('Ticket not found');
    });
  });

  describe('changeTicketStatus', () => {
    it('should change ticket status with valid transition', async () => {
      // Arrange
      const ticketId = 'ticket-123';
      const newStatus = TicketStatus.IN_PROGRESS;
      
      const currentTicket: Ticket = {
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
      
      const updatedTicket: Ticket = {
        ...currentTicket,
        status: newStatus,
        updatedAt: new Date()
      };
      
      mockTicketRepository.findById.mockResolvedValue(currentTicket);
      mockTicketRepository.updateStatus.mockResolvedValue(updatedTicket);
      mockSupportAuditRepository.create.mockResolvedValue({});

      // Act
      const result = await helpSupportService.changeTicketStatus(ticketId, newStatus);

      // Assert
      expect(result).toEqual(updatedTicket);
      expect(mockTicketRepository.updateStatus).toHaveBeenCalledWith(ticketId, newStatus);
      expect(mockSupportAuditRepository.create).toHaveBeenCalledWith({
        ticketId,
        action: AuditAction.STATUS_CHANGED,
        actorId: 'system',
        details: { status: newStatus }
      });
    });

    it('should throw an error for invalid status transition', async () => {
      // Arrange
      const ticketId = 'ticket-123';
      const invalidStatus = TicketStatus.CLOSED; // Cannot go from OPEN to CLOSED directly
      
      const currentTicket: Ticket = {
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
      
      mockTicketRepository.findById.mockResolvedValue(currentTicket);

      // Act & Assert
      await expect(helpSupportService.changeTicketStatus(ticketId, invalidStatus))
        .rejects.toThrow('Invalid status transition from open to closed');
    });
  });

  describe('addComment', () => {
    it('should add a comment to a ticket', async () => {
      // Arrange
      const ticketId = 'ticket-123';
      const authorId = 'user-456';
      const body = 'This is a test comment';
      const isInternal = false;
      
      const ticket: Ticket = {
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
      
      const comment: TicketComment = {
        id: 'comment-789',
        ticketId,
        authorId,
        body,
        isInternal,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      mockTicketRepository.findById.mockResolvedValue(ticket);
      mockTicketCommentRepository.create.mockResolvedValue(comment);
      mockTicketCommentRepository.findByTicketId.mockResolvedValue([comment]);
      mockSupportAuditRepository.create.mockResolvedValue({});

      // Act
      const result = await helpSupportService.addComment(ticketId, authorId, body, isInternal);

      // Assert
      expect(result).toEqual(comment);
      expect(mockTicketCommentRepository.create).toHaveBeenCalledWith({
        ticketId,
        authorId,
        body,
        isInternal
      });
      expect(mockSupportAuditRepository.create).toHaveBeenCalledWith({
        ticketId,
        action: AuditAction.COMMENT_ADDED,
        actorId: authorId,
        details: { isInternal }
      });
    });

    it('should throw an error when ticket is not found', async () => {
      // Arrange
      const ticketId = 'non-existent-ticket';
      const authorId = 'user-456';
      const body = 'This is a test comment';
      const isInternal = false;
      
      mockTicketRepository.findById.mockResolvedValue(null);

      // Act & Assert
      await expect(helpSupportService.addComment(ticketId, authorId, body, isInternal))
        .rejects.toThrow('Ticket not found');
    });
  });

  describe('createSLAPolicy', () => {
    it('should create a new SLA policy with valid input', async () => {
      // Arrange
      const tier = SLATier.STANDARD;
      const responseTimeTarget = 1440; // 24 hours in minutes
      const resolutionTimeTarget = 72; // 3 days in hours
      const queueId = 'queue-123';
      
      const expectedPolicy: SLAPolicy = {
        id: 'policy-123',
        tier,
        responseTimeTarget,
        resolutionTimeTarget,
        queueId,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      mockSLAPolicyRepository.create.mockResolvedValue(expectedPolicy);

      // Act
      const result = await helpSupportService.createSLAPolicy(tier, responseTimeTarget, resolutionTimeTarget, queueId);

      // Assert
      expect(result).toEqual(expectedPolicy);
      expect(mockSLAPolicyRepository.create).toHaveBeenCalledWith({
        tier,
        responseTimeTarget,
        resolutionTimeTarget,
        queueId
      });
    });

    it('should throw an error for invalid SLA policy input', async () => {
      // Arrange
      const tier = SLATier.STANDARD;
      const responseTimeTarget = 1440; // 24 hours in minutes
      const resolutionTimeTarget = 1; // 1 hour - invalid because response time should be less
      const queueId = 'queue-123';

      // Act & Assert
      await expect(helpSupportService.createSLAPolicy(tier, responseTimeTarget, resolutionTimeTarget, queueId))
        .rejects.toThrow('Response time target must be less than resolution time target');
    });
  });

  describe('escalateTicket', () => {
    it('should escalate a ticket', async () => {
      // Arrange
      const ticketId = 'ticket-123';
      
      const currentTicket: Ticket = {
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
      
      const escalatedTicket: Ticket = {
        ...currentTicket,
        status: TicketStatus.ESCALATED,
        updatedAt: new Date()
      };
      
      mockTicketRepository.findById.mockResolvedValue(currentTicket);
      mockTicketRepository.updateStatus.mockResolvedValue(escalatedTicket);
      mockSupportAuditRepository.create.mockResolvedValue({});

      // Act
      const result = await helpSupportService.escalateTicket(ticketId);

      // Assert
      expect(result).toEqual(escalatedTicket);
      expect(mockTicketRepository.updateStatus).toHaveBeenCalledWith(ticketId, TicketStatus.ESCALATED);
      expect(mockSupportAuditRepository.create).toHaveBeenCalledWith({
        ticketId,
        action: AuditAction.TICKET_ESCALATED,
        actorId: 'system',
        details: {}
      });
    });

    it('should throw an error when ticket is not found', async () => {
      // Arrange
      const ticketId = 'non-existent-ticket';
      mockTicketRepository.findById.mockResolvedValue(null);

      // Act & Assert
      await expect(helpSupportService.escalateTicket(ticketId))
        .rejects.toThrow('Ticket not found');
    });
  });

  describe('closeTicket', () => {
    it('should close a ticket', async () => {
      // Arrange
      const ticketId = 'ticket-123';
      
      const currentTicket: Ticket = {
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
      
      const closedTicket: Ticket = {
        ...currentTicket,
        status: TicketStatus.CLOSED,
        closedAt: new Date(),
        updatedAt: new Date()
      };
      
      mockTicketRepository.findById.mockResolvedValue(currentTicket);
      mockTicketRepository.updateStatus.mockResolvedValue(closedTicket);
      mockTicketRepository.update.mockResolvedValue(closedTicket);
      mockSupportAuditRepository.create.mockResolvedValue({});

      // Act
      const result = await helpSupportService.closeTicket(ticketId);

      // Assert
      expect(result).toEqual(closedTicket);
      expect(mockTicketRepository.updateStatus).toHaveBeenCalledWith(ticketId, TicketStatus.CLOSED);
      expect(mockTicketRepository.update).toHaveBeenCalledWith(ticketId, { closedAt: expect.any(Date) });
      expect(mockSupportAuditRepository.create).toHaveBeenCalledWith({
        ticketId,
        action: AuditAction.TICKET_CLOSED,
        actorId: 'system',
        details: {}
      });
    });

    it('should throw an error when ticket is not found', async () => {
      // Arrange
      const ticketId = 'non-existent-ticket';
      mockTicketRepository.findById.mockResolvedValue(null);

      // Act & Assert
      await expect(helpSupportService.closeTicket(ticketId))
        .rejects.toThrow('Ticket not found');
    });
  });
});