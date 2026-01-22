import { ValidationService } from '../../../src/application/services/ValidationService';
import { Ticket, TicketStatus, TicketPriority, TicketChannel } from '../../../src/domain/models/Ticket';
import { TicketComment } from '../../../src/domain/models/TicketComment';
import { SLAPolicy, SLATier } from '../../../src/domain/models/SLAPolicy';

describe('ValidationService', () => {
  describe('validateTicket', () => {
    it('should validate a valid ticket', () => {
      // Arrange
      const validTicket: Partial<Ticket> = {
        subject: 'Valid Subject',
        body: 'Valid body content',
        status: TicketStatus.OPEN,
        priority: TicketPriority.MEDIUM,
        channelId: TicketChannel.IN_APP
      };

      // Act & Assert
      expect(() => ValidationService.validateTicket(validTicket)).not.toThrow();
    });

    it('should throw an error for invalid subject', () => {
      // Arrange
      const invalidTicket: Partial<Ticket> = {
        subject: '', // Empty subject
        body: 'Valid body content'
      };

      // Act & Assert
      expect(() => ValidationService.validateTicket(invalidTicket))
        .toThrow('Ticket subject must be a non-empty string');
    });

    it('should throw an error for subject that is too long', () => {
      // Arrange
      const invalidTicket: Partial<Ticket> = {
        subject: 'A'.repeat(256), // 256 characters, exceeds limit of 255
        body: 'Valid body content'
      };

      // Act & Assert
      expect(() => ValidationService.validateTicket(invalidTicket))
        .toThrow('Ticket subject must be no more than 255 characters');
    });

    it('should throw an error for invalid status', () => {
      // Arrange
      const invalidTicket: Partial<Ticket> = {
        subject: 'Valid Subject',
        body: 'Valid body content',
        status: 'invalid_status' as TicketStatus
      };

      // Act & Assert
      expect(() => ValidationService.validateTicket(invalidTicket))
        .toThrow('Invalid ticket status. Must be one of: open, in_progress, resolved, closed, escalated');
    });

    it('should validate valid status transitions', () => {
      // Arrange
      const ticketWithTransition: Partial<Ticket> = {
        status: TicketStatus.IN_PROGRESS
      };
      (ticketWithTransition as any).previousStatus = TicketStatus.OPEN;

      // Act & Assert
      expect(() => ValidationService.validateTicket(ticketWithTransition)).not.toThrow();
    });

    it('should throw an error for invalid status transition', () => {
      // Arrange
      const ticketWithInvalidTransition: Partial<Ticket> = {
        status: TicketStatus.CLOSED
      };
      (ticketWithInvalidTransition as any).previousStatus = TicketStatus.OPEN;

      // Act & Assert
      expect(() => ValidationService.validateTicket(ticketWithInvalidTransition))
        .toThrow('Invalid status transition from open to closed');
    });
  });

  describe('validateTicketComment', () => {
    it('should validate a valid comment', () => {
      // Arrange
      const validComment: Partial<TicketComment> = {
        body: 'Valid comment body',
        isInternal: false
      };

      // Act & Assert
      expect(() => ValidationService.validateTicketComment(validComment)).not.toThrow();
    });

    it('should throw an error for invalid comment body', () => {
      // Arrange
      const invalidComment: Partial<TicketComment> = {
        body: '' // Empty body
      };

      // Act & Assert
      expect(() => ValidationService.validateTicketComment(invalidComment))
        .toThrow('Comment body must be a non-empty string');
    });

    it('should throw an error for invalid isInternal flag', () => {
      // Arrange
      const invalidComment: Partial<TicketComment> = {
        body: 'Valid comment body',
        isInternal: 'not-a-boolean' as any
      };

      // Act & Assert
      expect(() => ValidationService.validateTicketComment(invalidComment))
        .toThrow('Comment isInternal flag must be a boolean');
    });
  });

  describe('validateSLAPolicy', () => {
    it('should validate a valid SLA policy', () => {
      // Arrange
      const validPolicy: Partial<SLAPolicy> = {
        tier: SLATier.STANDARD,
        responseTimeTarget: 1440,
        resolutionTimeTarget: 72,
        queueId: 'queue-123'
      };

      // Act & Assert
      expect(() => ValidationService.validateSLAPolicy(validPolicy)).not.toThrow();
    });

    it('should throw an error for invalid tier', () => {
      // Arrange
      const invalidPolicy: Partial<SLAPolicy> = {
        tier: 'invalid_tier' as SLATier,
        responseTimeTarget: 1440,
        resolutionTimeTarget: 72,
        queueId: 'queue-123'
      };

      // Act & Assert
      expect(() => ValidationService.validateSLAPolicy(invalidPolicy))
        .toThrow('Invalid SLA tier. Must be one of: standard, premium, vip');
    });

    it('should throw an error for invalid response time target', () => {
      // Arrange
      const invalidPolicy: Partial<SLAPolicy> = {
        tier: SLATier.STANDARD,
        responseTimeTarget: -1, // Negative value
        resolutionTimeTarget: 72,
        queueId: 'queue-123'
      };

      // Act & Assert
      expect(() => ValidationService.validateSLAPolicy(invalidPolicy))
        .toThrow('Response time target must be a positive integer');
    });

    it('should throw an error for invalid resolution time target', () => {
      // Arrange
      const invalidPolicy: Partial<SLAPolicy> = {
        tier: SLATier.STANDARD,
        responseTimeTarget: 1440,
        resolutionTimeTarget: 0, // Zero value
        queueId: 'queue-123'
      };

      // Act & Assert
      expect(() => ValidationService.validateSLAPolicy(invalidPolicy))
        .toThrow('Resolution time target must be a positive integer');
    });
  });

  describe('validateStatusTransition', () => {
    it('should allow valid status transitions', () => {
      // Act & Assert
      expect(() => ValidationService.validateStatusTransition(TicketStatus.OPEN, TicketStatus.IN_PROGRESS))
        .not.toThrow();
      expect(() => ValidationService.validateStatusTransition(TicketStatus.IN_PROGRESS, TicketStatus.RESOLVED))
        .not.toThrow();
      expect(() => ValidationService.validateStatusTransition(TicketStatus.RESOLVED, TicketStatus.CLOSED))
        .not.toThrow();
    });

    it('should throw an error for invalid status transitions', () => {
      // Act & Assert
      expect(() => ValidationService.validateStatusTransition(TicketStatus.OPEN, TicketStatus.CLOSED))
        .toThrow('Invalid status transition from open to closed');
      expect(() => ValidationService.validateStatusTransition(TicketStatus.RESOLVED, TicketStatus.OPEN))
        .not.toThrow(); // Reopening is allowed
    });
  });

  describe('validateTicketAssignment', () => {
    it('should validate valid assignment', () => {
      // Act & Assert
      expect(() => ValidationService.validateTicketAssignment('user-123'))
        .not.toThrow();
    });

    it('should throw an error for missing assignee ID', () => {
      // Act & Assert
      expect(() => ValidationService.validateTicketAssignment(''))
        .toThrow('Assignee ID is required');
    });

    it('should throw an error for invalid assignee ID type', () => {
      // Act & Assert
      expect(() => ValidationService.validateTicketAssignment(123 as any))
        .toThrow('Assignee ID must be a string');
    });
  });

  describe('validateSLAConstraints', () => {
    it('should validate valid SLA constraints', () => {
      // Arrange
      const validPolicy: Partial<SLAPolicy> = {
        responseTimeTarget: 60, // 1 hour in minutes
        resolutionTimeTarget: 24 // 24 hours
      };

      // Act & Assert
      expect(() => ValidationService.validateSLAConstraints(validPolicy)).not.toThrow();
    });

    it('should throw an error when response time is greater than resolution time', () => {
      // Arrange
      const invalidPolicy: Partial<SLAPolicy> = {
        responseTimeTarget: 1440, // 24 hours in minutes
        resolutionTimeTarget: 1 // 1 hour - invalid because response time should be less
      };

      // Act & Assert
      expect(() => ValidationService.validateSLAConstraints(invalidPolicy))
        .toThrow('Response time target must be less than resolution time target');
    });
  });

  describe('validateUserPermission', () => {
    it('should allow valid user permissions', () => {
      // Act & Assert
      expect(() => ValidationService.validateUserPermission('agent', 'update_ticket', 'user-123', 'agent-456'))
        .not.toThrow();
      expect(() => ValidationService.validateUserPermission('user', 'create_ticket', 'user-123', 'user-123'))
        .not.toThrow();
    });

    it('should throw an error for insufficient permissions', () => {
      // Act & Assert
      expect(() => ValidationService.validateUserPermission('user', 'delete_ticket', 'user-123', 'user-123'))
        .toThrow('User with role user does not have permission to delete_ticket');
    });

    it('should throw an error for user trying to access another user\'s ticket', () => {
      // Act & Assert
      expect(() => ValidationService.validateUserPermission('user', 'update_ticket', 'user-123', 'user-456'))
        .toThrow('Users can only perform this action on their own tickets');
    });
  });
});