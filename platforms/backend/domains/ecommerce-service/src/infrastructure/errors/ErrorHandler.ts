/**
 * Custom error types for the E-Commerce Service
 */

export class EcommerceError extends Error {
  constructor(
    public readonly code: string,
    message: string,
    public readonly statusCode: number = 500,
    public readonly details?: any
  ) {
    super(message);
    this.name = 'EcommerceError';
  }
}

export class ValidationError extends EcommerceError {
  constructor(message: string, details?: any) {
    super('VALIDATION_ERROR', message, 400, details);
    this.name = 'ValidationError';
  }
}

export class NotFoundError extends EcommerceError {
  constructor(message: string) {
    super('NOT_FOUND', message, 404);
    this.name = 'NotFoundError';
  }
}

export class UnauthorizedError extends EcommerceError {
  constructor(message: string) {
    super('UNAUTHORIZED', message, 401);
    this.name = 'UnauthorizedError';
  }
}

export class ForbiddenError extends EcommerceError {
  constructor(message: string) {
    super('FORBIDDEN', message, 403);
    this.name = 'ForbiddenError';
  }
}

export class DatabaseError extends EcommerceError {
  constructor(message: string, details?: any) {
    super('DATABASE_ERROR', message, 500, details);
    this.name = 'DatabaseError';
  }
}

export class BusinessLogicError extends EcommerceError {
  constructor(message: string, details?: any) {
    super('BUSINESS_LOGIC_ERROR', message, 400, details);
    this.name = 'BusinessLogicError';
  }
}