export class EventsSchedulingError extends Error {
  constructor(
    public readonly code: string,
    message: string,
    public readonly statusCode: number = 500,
    public readonly details?: any
  ) {
    super(message);
    this.name = 'EventsSchedulingError';
  }
}

export class ValidationError extends EventsSchedulingError {
  constructor(message: string, details?: any) {
    super('VALIDATION_ERROR', message, 400, details);
    this.name = 'ValidationError';
  }
}

export class NotFoundError extends EventsSchedulingError {
  constructor(message: string) {
    super('NOT_FOUND', message, 404);
    this.name = 'NotFoundError';
  }
}

export class UnauthorizedError extends EventsSchedulingError {
  constructor(message: string) {
    super('UNAUTHORIZED', message, 401);
    this.name = 'UnauthorizedError';
  }
}

export class ForbiddenError extends EventsSchedulingError {
  constructor(message: string) {
    super('FORBIDDEN', message, 403);
    this.name = 'ForbiddenError';
  }
}

export class DatabaseError extends EventsSchedulingError {
  constructor(message: string, details?: any) {
    super('DATABASE_ERROR', message, 500, details);
    this.name = 'DatabaseError';
  }
}

export class ServiceUnavailableError extends EventsSchedulingError {
  constructor(message: string) {
    super('SERVICE_UNAVAILABLE', message, 503);
    this.name = 'ServiceUnavailableError';
  }
}

export class ConflictError extends EventsSchedulingError {
  constructor(message: string, details?: any) {
    super('CONFLICT', message, 409, details);
    this.name = 'ConflictError';
  }
}

export class BadRequestError extends EventsSchedulingError {
  constructor(message: string, details?: any) {
    super('BAD_REQUEST', message, 400, details);
    this.name = 'BadRequestError';
  }
}

export class EventNotFoundError extends NotFoundError {
  constructor(id: string) {
    super(`Event with ID ${id} not found`);
    this.name = 'EventNotFoundError';
  }
}

export class RSVPNotFoundError extends NotFoundError {
  constructor(id: string) {
    super(`RSVP with ID ${id} not found`);
    this.name = 'RSVPNotFoundError';
  }
}

export class TicketNotFoundError extends NotFoundError {
  constructor(id: string) {
    super(`Ticket with ID ${id} not found`);
    this.name = 'TicketNotFoundError';
  }
}

export class ScheduledJobNotFoundError extends NotFoundError {
  constructor(id: string) {
    super(`Scheduled job with ID ${id} not found`);
    this.name = 'ScheduledJobNotFoundError';
  }
}

export class InvalidEventStatusTransitionError extends ValidationError {
  constructor(fromStatus: string, toStatus: string) {
    super(`Cannot transition event from ${fromStatus} to ${toStatus}`, { fromStatus, toStatus });
    this.name = 'InvalidEventStatusTransitionError';
  }
}

export class InvalidRSVPStatusTransitionError extends ValidationError {
  constructor(fromStatus: string, toStatus: string) {
    super(`Cannot transition RSVP from ${fromStatus} to ${toStatus}`, { fromStatus, toStatus });
    this.name = 'InvalidRSVPStatusTransitionError';
  }
}

export class InvalidTicketStatusTransitionError extends ValidationError {
  constructor(fromStatus: string, toStatus: string) {
    super(`Cannot transition ticket from ${fromStatus} to ${toStatus}`, { fromStatus, toStatus });
    this.name = 'InvalidTicketStatusTransitionError';
  }
}

export class InvalidScheduledJobStatusTransitionError extends ValidationError {
  constructor(fromStatus: string, toStatus: string) {
    super(`Cannot transition scheduled job from ${fromStatus} to ${toStatus}`, { fromStatus, toStatus });
    this.name = 'InvalidScheduledJobStatusTransitionError';
  }
}

export class DuplicateIdempotencyTokenError extends ConflictError {
  constructor(token: string) {
    super(`Scheduled job with idempotency token ${token} already exists`, { token });
    this.name = 'DuplicateIdempotencyTokenError';
  }
}

export class EventTimeValidationError extends ValidationError {
  constructor(message: string) {
    super(`Event time validation error: ${message}`);
    this.name = 'EventTimeValidationError';
  }
}

export class EventOwnershipError extends ForbiddenError {
  constructor(message: string) {
    super(`Event ownership error: ${message}`);
    this.name = 'EventOwnershipError';
  }
}

export class InsufficientPermissionsError extends ForbiddenError {
  constructor(resource: string, action: string) {
    super(`Insufficient permissions to ${action} ${resource}`);
    this.name = 'InsufficientPermissionsError';
  }
}

export class EventCreationError extends ValidationError {
  constructor(message: string, details?: any) {
    super(`Event creation failed: ${message}`, details);
    this.name = 'EventCreationError';
  }
}

export class EventUpdateError extends ValidationError {
  constructor(message: string, details?: any) {
    super(`Event update failed: ${message}`, details);
    this.name = 'EventUpdateError';
  }
}

export class EventDeletionError extends ValidationError {
  constructor(message: string, details?: any) {
    super(`Event deletion failed: ${message}`, details);
    this.name = 'EventDeletionError';
  }
}

export class RSVPCreationError extends ValidationError {
  constructor(message: string, details?: any) {
    super(`RSVP creation failed: ${message}`, details);
    this.name = 'RSVPCreationError';
  }
}

export class RSVPUpdateError extends ValidationError {
  constructor(message: string, details?: any) {
    super(`RSVP update failed: ${message}`, details);
    this.name = 'RSVPUpdateError';
  }
}

export class TicketCreationError extends ValidationError {
  constructor(message: string, details?: any) {
    super(`Ticket creation failed: ${message}`, details);
    this.name = 'TicketCreationError';
  }
}

export class TicketUpdateError extends ValidationError {
  constructor(message: string, details?: any) {
    super(`Ticket update failed: ${message}`, details);
    this.name = 'TicketUpdateError';
  }
}

export class ScheduledJobCreationError extends ValidationError {
  constructor(message: string, details?: any) {
    super(`Scheduled job creation failed: ${message}`, details);
    this.name = 'ScheduledJobCreationError';
  }
}

export class ScheduledJobUpdateError extends ValidationError {
  constructor(message: string, details?: any) {
    super(`Scheduled job update failed: ${message}`, details);
    this.name = 'ScheduledJobUpdateError';
  }
}

export class DatabaseConnectionError extends DatabaseError {
  constructor(message: string, details?: any) {
    super(`Database connection error: ${message}`, details);
    this.name = 'DatabaseConnectionError';
  }
}

export class DatabaseQueryError extends DatabaseError {
  constructor(message: string, details?: any) {
    super(`Database query error: ${message}`, details);
    this.name = 'DatabaseQueryError';
  }
}

export class AuthenticationError extends UnauthorizedError {
  constructor(message: string) {
    super(`Authentication failed: ${message}`);
    this.name = 'AuthenticationError';
  }
}

export class AuthorizationError extends ForbiddenError {
  constructor(message: string) {
    super(`Authorization failed: ${message}`);
    this.name = 'AuthorizationError';
  }
}