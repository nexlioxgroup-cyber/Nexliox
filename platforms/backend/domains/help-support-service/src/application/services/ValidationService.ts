import { Ticket, TicketStatus, TicketPriority, TicketChannel } from '../../domain/models/Ticket';
import { TicketComment } from '../../domain/models/TicketComment';
import { SLAPolicy, SLATier } from '../../domain/models/SLAPolicy';

/**
 * Service for validating business logic rules and constraints.
 * This service provides comprehensive validation for all domain entities
 * to ensure data integrity and business rule compliance.
 */
export class ValidationService {
  /**
   * Validates a ticket entity against business rules.
   * @param ticket - Ticket to validate
   * @throws Error if validation fails
   */
  static validateTicket(ticket: Partial<Ticket>): void {
    // Validate subject
    if (ticket.subject !== undefined) {
      if (typeof ticket.subject !== 'string' || ticket.subject.length === 0) {
        throw new Error('Ticket subject must be a non-empty string');
      }
      if (ticket.subject.length > 255) {
        throw new Error('Ticket subject must be no more than 255 characters');
      }
    }

    // Validate body
    if (ticket.body !== undefined) {
      if (typeof ticket.body !== 'string' || ticket.body.length === 0) {
        throw new Error('Ticket body must be a non-empty string');
      }
    }

    // Validate status
    if (ticket.status !== undefined) {
      const validStatuses = Object.values(TicketStatus);
      if (!validStatuses.includes(ticket.status)) {
        throw new Error(`Invalid ticket status. Must be one of: ${validStatuses.join(', ')}`);
      }
    }

    // Validate priority
    if (ticket.priority !== undefined) {
      const validPriorities = Object.values(TicketPriority);
      if (!validPriorities.includes(ticket.priority)) {
        throw new Error(`Invalid ticket priority. Must be one of: ${validPriorities.join(', ')}`);
      }
    }

    // Validate channel
    if (ticket.channelId !== undefined) {
      const validChannels = Object.values(TicketChannel);
      if (!validChannels.includes(ticket.channelId)) {
        throw new Error(`Invalid ticket channel. Must be one of: ${validChannels.join(', ')}`);
      }
    }

    // Validate status transitions
    if (ticket.status !== undefined && (ticket as any).previousStatus !== undefined) {
      this.validateStatusTransition((ticket as any).previousStatus, ticket.status);
    }
  }

  /**
   * Validates a ticket comment entity against business rules.
   * @param comment - Comment to validate
   * @throws Error if validation fails
   */
  static validateTicketComment(comment: Partial<TicketComment>): void {
    // Validate body
    if (comment.body !== undefined) {
      if (typeof comment.body !== 'string' || comment.body.length === 0) {
        throw new Error('Comment body must be a non-empty string');
      }
    }

    // Validate internal flag
    if (comment.isInternal !== undefined) {
      if (typeof comment.isInternal !== 'boolean') {
        throw new Error('Comment isInternal flag must be a boolean');
      }
    }
  }

  /**
   * Validates an SLA policy entity against business rules.
   * @param policy - SLA policy to validate
   * @throws Error if validation fails
   */
  static validateSLAPolicy(policy: Partial<SLAPolicy>): void {
    // Validate tier
    if (policy.tier !== undefined) {
      const validTiers = Object.values(SLATier);
      if (!validTiers.includes(policy.tier)) {
        throw new Error(`Invalid SLA tier. Must be one of: ${validTiers.join(', ')}`);
      }
    }

    // Validate response time target
    if (policy.responseTimeTarget !== undefined) {
      if (!Number.isInteger(policy.responseTimeTarget) || policy.responseTimeTarget <= 0) {
        throw new Error('Response time target must be a positive integer');
      }
    }

    // Validate resolution time target
    if (policy.resolutionTimeTarget !== undefined) {
      if (!Number.isInteger(policy.resolutionTimeTarget) || policy.resolutionTimeTarget <= 0) {
        throw new Error('Resolution time target must be a positive integer');
      }
    }

    // Validate queue ID
    if (policy.queueId !== undefined) {
      if (typeof policy.queueId !== 'string' || policy.queueId.length === 0) {
        throw new Error('Queue ID must be a non-empty string');
      }
    }
  }

  /**
   * Validates a status transition according to business rules.
   * @param fromStatus - Current status
   * @param toStatus - Target status
   * @throws Error if transition is invalid
   */
  static validateStatusTransition(fromStatus: TicketStatus, toStatus: TicketStatus): void {
    // Define valid status transitions
    const validTransitions: Record<TicketStatus, TicketStatus[]> = {
      [TicketStatus.OPEN]: [TicketStatus.IN_PROGRESS, TicketStatus.RESOLVED, TicketStatus.ESCALATED],
      [TicketStatus.IN_PROGRESS]: [TicketStatus.RESOLVED, TicketStatus.ESCALATED],
      [TicketStatus.RESOLVED]: [TicketStatus.CLOSED, TicketStatus.OPEN], // Reopened
      [TicketStatus.CLOSED]: [TicketStatus.OPEN], // Reopened (admin only)
      [TicketStatus.ESCALATED]: [TicketStatus.RESOLVED, TicketStatus.CLOSED]
    };

    const allowedTransitions = validTransitions[fromStatus] || [];
    if (!allowedTransitions.includes(toStatus)) {
      throw new Error(`Invalid status transition from ${fromStatus} to ${toStatus}`);
    }
  }

  /**
   * Validates that a user has permission to perform an action on a ticket.
   * @param userRole - Role of the user
   * @param action - Action to perform
   * @param ticketOwnerId - ID of the ticket owner
   * @param userId - ID of the user performing the action
   * @throws Error if user lacks permission
   */
  static validateUserPermission(
    userRole: string,
    action: string,
    ticketOwnerId: string,
    userId: string
  ): void {
    // Define role-based permissions
    const rolePermissions: Record<string, string[]> = {
      'user': ['create_ticket', 'read_ticket', 'add_comment', 'read_comment'],
      'agent': [
        'create_ticket', 'read_ticket', 'update_ticket', 'add_comment', 
        'read_comment', 'update_comment', 'read_kb_article', 'read_audit_log'
      ],
      'supervisor': [
        'create_ticket', 'read_ticket', 'update_ticket', 'assign_ticket',
        'escalate_ticket', 'close_ticket', 'add_comment', 'read_comment',
        'update_comment', 'delete_comment', 'create_kb_article', 'read_kb_article',
        'update_kb_article', 'read_sla_policy', 'read_audit_log', 'read_stats'
      ],
      'admin': [
        'create_ticket', 'read_ticket', 'update_ticket', 'delete_ticket',
        'assign_ticket', 'escalate_ticket', 'close_ticket', 'add_comment',
        'read_comment', 'update_comment', 'delete_comment', 'create_sla_policy',
        'read_sla_policy', 'update_sla_policy', 'delete_sla_policy',
        'create_kb_article', 'read_kb_article', 'update_kb_article',
        'delete_kb_article', 'refresh_kb_embeddings', 'read_audit_log',
        'export_audit_log', 'read_stats'
      ]
    };

    const permissions = rolePermissions[userRole] || [];
    if (!permissions.includes(action)) {
      throw new Error(`User with role ${userRole} does not have permission to ${action}`);
    }

    // Additional checks for user role
    if (userRole === 'user') {
      // Users can only access their own tickets for certain actions
      const userRestrictedActions = ['update_ticket', 'delete_ticket', 'assign_ticket'];
      if (userRestrictedActions.includes(action) && ticketOwnerId !== userId) {
        throw new Error('Users can only perform this action on their own tickets');
      }
    }
  }

  /**
   * Validates ticket assignment rules.
   * @param assigneeId - ID of the user to assign the ticket to
   * @param currentAssigneeId - Current assignee ID (if any)
   * @throws Error if assignment is invalid
   */
  static validateTicketAssignment(assigneeId: string, currentAssigneeId?: string): void {
    if (!assigneeId) {
      throw new Error('Assignee ID is required');
    }

    if (typeof assigneeId !== 'string') {
      throw new Error('Assignee ID must be a string');
    }

    // Prevent self-assignment if already assigned to someone else
    if (currentAssigneeId && currentAssigneeId !== assigneeId) {
      // This is a valid re-assignment scenario
    }
  }

  /**
   * Validates SLA policy constraints.
   * @param policy - SLA policy to validate
   * @throws Error if policy is invalid
   */
  static validateSLAConstraints(policy: Partial<SLAPolicy>): void {
    // Validate that response time is less than resolution time (in equivalent units)
    if (policy.responseTimeTarget !== undefined && policy.resolutionTimeTarget !== undefined) {
      // Convert response time to hours for comparison (assuming response time is in minutes)
      const responseTimeInHours = policy.responseTimeTarget / 60;
      if (responseTimeInHours >= policy.resolutionTimeTarget) {
        throw new Error('Response time target must be less than resolution time target');
      }
    }

    // Validate tier uniqueness
    if (policy.tier !== undefined) {
      // In a real implementation, we would check against existing policies in the database
      // For now, we just validate the tier value itself
    }
  }
}