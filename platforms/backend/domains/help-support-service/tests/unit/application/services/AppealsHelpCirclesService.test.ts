import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import { HelpSupportServiceImpl } from '../../../../src/application/services/HelpSupportServiceImpl';
import { Appeal, AppealStatus, AppealType } from '../../../../src/domain/models/Appeal';
import { Ticket, TicketStatus, TicketPriority, TicketChannel } from '../../../../src/domain/models/Ticket';
import { HelpCircle } from '../../../../src/domain/models/HelpCircle';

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
  assignTicket: jest.fn(),
  findByAppealId: jest.fn(),
  findProLinkTickets: jest.fn(),
  findByLocation: jest.fn(),
};

const mockTicketCommentRepository = {
  create: jest.fn(),
  findById: jest.fn(),
  findByTicketId: jest.fn(),
  update: jest.fn(),
  delete: jest.fn(),
};

const mockSLAPolicyRepository = {
  create: jest.fn(),
  findById: jest.fn(),
  findByTier: jest.fn(),
  findAll: jest.fn(),
  update: jest.fn(),
  delete: jest.fn(),
};

const mockSupportAuditRepository = {
  create: jest.fn(),
  findById: jest.fn(),
  findByTicketId: jest.fn(),
  findByActorId: jest.fn(),
  findByAction: jest.fn(),
  findByDateRange: jest.fn(),
  delete: jest.fn(),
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
  findByDateRange: jest.fn(),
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
  findAll: jest.fn(),
};

describe('HelpSupportService - Appeals Functionality', () => {
  let helpSupportService: HelpSupportServiceImpl;

  beforeEach(() => {
    jest.clearAllMocks();
    
    helpSupportService = new HelpSupportServiceImpl(
      mockTicketRepository as any,
      mockTicketCommentRepository as any,
      mockSLAPolicyRepository as any,
      mockSupportAuditRepository as any,
      mockAppealRepository as any,
      mockHelpCircleRepository as any
    );
  });

  describe('createAppeal', () => {
    it('should create a new appeal with valid input', async () => {
      // Arrange
      const userId = 'user-123';
      const originalActionId = 'action-456';
      const appealType = AppealType.MODERATION;
      const reason = 'I believe this moderation decision is incorrect';
      const originalDecision = 'Content removed for policy violation';
      const evidence = ['evidence-1', 'evidence-2'];

      const expectedAppeal: Appeal = {
        id: 'appeal-123',
        userId,
        originalActionId,
        appealType,
        reason,
        status: AppealStatus.PENDING,
        submittedAt: new Date(),
        originalDecision,
        evidence,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockAppealRepository.create.mockResolvedValue(expectedAppeal);
      mockSupportAuditRepository.create.mockResolvedValue({});

      // Act
      const result = await helpSupportService.createAppeal(
        userId,
        originalActionId,
        appealType,
        reason,
        originalDecision,
        evidence
      );

      // Assert
      expect(result).toEqual(expectedAppeal);
      expect(mockAppealRepository.create).toHaveBeenCalledWith({
        userId,
        originalActionId,
        appealType,
        reason,
        status: AppealStatus.PENDING,
        submittedAt: expect.any(Date),
        originalDecision,
        evidence
      });
    });

    it('should throw an error for missing required fields', async () => {
      // Act & Assert
      await expect(helpSupportService.createAppeal(
        '', // Missing userId
        'action-456',
        AppealType.MODERATION,
        'reason',
        'original decision'
      )).rejects.toThrow('Missing required appeal fields');
    });
  });

  describe('getAppealById', () => {
    it('should return an appeal when found', async () => {
      // Arrange
      const appealId = 'appeal-123';
      const expectedAppeal: Appeal = {
        id: appealId,
        userId: 'user-123',
        originalActionId: 'action-456',
        appealType: AppealType.MODERATION,
        reason: 'I believe this moderation decision is incorrect',
        status: AppealStatus.PENDING,
        submittedAt: new Date(),
        originalDecision: 'Content removed for policy violation',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockAppealRepository.findById.mockResolvedValue(expectedAppeal);

      // Act
      const result = await helpSupportService.getAppealById(appealId);

      // Assert
      expect(result).toEqual(expectedAppeal);
      expect(mockAppealRepository.findById).toHaveBeenCalledWith(appealId);
    });

    it('should return null when appeal is not found', async () => {
      // Arrange
      const appealId = 'non-existent-appeal';
      mockAppealRepository.findById.mockResolvedValue(null);

      // Act
      const result = await helpSupportService.getAppealById(appealId);

      // Assert
      expect(result).toBeNull();
    });
  });

  describe('approveAppeal', () => {
    it('should approve an appeal', async () => {
      // Arrange
      const appealId = 'appeal-123';
      const reviewedBy = 'moderator-456';
      const resolutionNotes = 'Appeal approved, content restored';

      const existingAppeal: Appeal = {
        id: appealId,
        userId: 'user-123',
        originalActionId: 'action-456',
        appealType: AppealType.MODERATION,
        reason: 'I believe this moderation decision is incorrect',
        status: AppealStatus.PENDING,
        submittedAt: new Date(),
        originalDecision: 'Content removed for policy violation',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const updatedAppeal: Appeal = {
        ...existingAppeal,
        status: AppealStatus.APPROVED,
        reviewedAt: new Date(),
        reviewedBy,
        resolutionNotes,
        updatedAt: new Date(),
      };

      mockAppealRepository.findById.mockResolvedValue(existingAppeal);
      mockAppealRepository.update.mockResolvedValue(updatedAppeal);

      // Act
      const result = await helpSupportService.approveAppeal(appealId, reviewedBy, resolutionNotes);

      // Assert
      expect(result).toEqual(updatedAppeal);
      expect(mockAppealRepository.update).toHaveBeenCalledWith(appealId, {
        status: AppealStatus.APPROVED,
        reviewedAt: expect.any(Date),
        reviewedBy,
        resolutionNotes
      });
    });
  });
});

describe('HelpSupportService - Help Circles Functionality', () => {
  let helpSupportService: HelpSupportServiceImpl;

  beforeEach(() => {
    jest.clearAllMocks();
    
    helpSupportService = new HelpSupportServiceImpl(
      mockTicketRepository as any,
      mockTicketCommentRepository as any,
      mockSLAPolicyRepository as any,
      mockSupportAuditRepository as any,
      mockAppealRepository as any,
      mockHelpCircleRepository as any
    );
  });

  describe('createHelpCircle', () => {
    it('should create a new help circle with valid input', async () => {
      // Arrange
      const name = 'Downtown Help Circle';
      const description = 'Help circle for downtown residents';
      const ownerId = 'user-123';
      const latitude = 40.7128;
      const longitude = -74.0060;
      const radius = 1000; // 1km radius

      const expectedCircle: HelpCircle = {
        id: 'circle-123',
        name,
        description,
        ownerId,
        members: [ownerId], // Owner is automatically added as member
        location: { latitude, longitude },
        radius,
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      mockHelpCircleRepository.create.mockResolvedValue(expectedCircle);

      // Act
      const result = await helpSupportService.createHelpCircle(
        name,
        description,
        ownerId,
        latitude,
        longitude,
        radius
      );

      // Assert
      expect(result).toEqual(expectedCircle);
      expect(mockHelpCircleRepository.create).toHaveBeenCalledWith({
        name,
        description,
        ownerId,
        members: [ownerId],
        location: { latitude, longitude },
        radius,
        isActive: true
      });
    });

    it('should throw an error for invalid coordinates', async () => {
      // Act & Assert
      await expect(helpSupportService.createHelpCircle(
        'Circle Name',
        'Description',
        'owner-123',
        100, // Invalid latitude
        -74.0060,
        1000
      )).rejects.toThrow('Invalid coordinates');
    });
  });

  describe('getHelpCirclesByLocation', () => {
    it('should return help circles near the specified location', async () => {
      // Arrange
      const latitude = 40.7128;
      const longitude = -74.0060;
      const radius = 1000; // 1km radius

      const expectedCircles: HelpCircle[] = [
        {
          id: 'circle-1',
          name: 'Downtown Help Circle',
          description: 'Help circle for downtown residents',
          ownerId: 'user-123',
          members: ['user-123'],
          location: { latitude, longitude },
          radius,
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date(),
        }
      ];

      mockHelpCircleRepository.findByLocation.mockResolvedValue(expectedCircles);

      // Act
      const result = await helpSupportService.getHelpCirclesByLocation(
        latitude,
        longitude,
        radius
      );

      // Assert
      expect(result).toEqual(expectedCircles);
      expect(mockHelpCircleRepository.findByLocation).toHaveBeenCalledWith(
        latitude,
        longitude,
        radius
      );
    });
  });
});

describe('HelpSupportService - ProLink Support Functionality', () => {
  let helpSupportService: HelpSupportServiceImpl;

  beforeEach(() => {
    jest.clearAllMocks();
    
    helpSupportService = new HelpSupportServiceImpl(
      mockTicketRepository as any,
      mockTicketCommentRepository as any,
      mockSLAPolicyRepository as any,
      mockSupportAuditRepository as any,
      mockAppealRepository as any,
      mockHelpCircleRepository as any
    );
  });

  describe('getProLinkSupportInfo', () => {
    it('should return ProLink support information', async () => {
      // Act
      const result = await helpSupportService.getProLinkSupportInfo();

      // Assert
      expect(result).toEqual({
        features: ['Priority Support', 'Dedicated Account Manager', 'Enhanced SLA', 'Pro Tools Access'],
        contact: {
          email: 'pro@nexliox.com',
          phone: '+1-800-PRO-SUPPORT',
          chat: true
        },
        responseTime: '2 hours for critical issues',
        resolutionTime: '24 hours for critical issues'
      });
    });
  });

  describe('createProLinkTicket', () => {
    it('should create a ProLink ticket with high priority by default', async () => {
      // Arrange
      const userId = 'user-123';
      const subject = 'ProLink Support Request';
      const body = 'I need help with my ProLink account';
      const expectedTicket: Ticket = {
        id: 'ticket-123',
        userId,
        subject,
        body,
        status: TicketStatus.OPEN,
        priority: TicketPriority.HIGH,
        channelId: TicketChannel.IN_APP,
        createdAt: new Date(),
        updatedAt: new Date(),
        isProLinkTicket: true,
      };

      mockTicketRepository.create.mockResolvedValue(expectedTicket);
      mockSupportAuditRepository.create.mockResolvedValue({});

      // Act
      const result = await helpSupportService.createProLinkTicket(userId, subject, body);

      // Assert
      expect(result).toEqual(expectedTicket);
      expect(mockTicketRepository.create).toHaveBeenCalledWith({
        userId,
        subject,
        body,
        status: TicketStatus.OPEN,
        priority: TicketPriority.HIGH,
        channelId: TicketChannel.IN_APP,
        isProLinkTicket: true,
        location: undefined
      });
    });
  });
});