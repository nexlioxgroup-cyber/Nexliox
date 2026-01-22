import { FastifyRequest, FastifyReply, DoneFuncWithErrOrRes } from 'fastify';
import { logger } from '@bootstrap/logger';

export class InputValidationMiddleware {
  // Validate that a string is not empty and within length limits
  static validateString(value: string, fieldName: string, minLength: number = 1, maxLength: number = 1000): string | null {
    if (typeof value !== 'string') {
      return `${fieldName} must be a string`;
    }
    
    if (value.length < minLength) {
      return `${fieldName} must be at least ${minLength} characters long`;
    }
    
    if (value.length > maxLength) {
      return `${fieldName} must be no more than ${maxLength} characters long`;
    }
    
    return null;
  }
  
  // Validate that a value is a valid UUID
  static validateUUID(value: string, fieldName: string): string | null {
    if (typeof value !== 'string') {
      return `${fieldName} must be a string`;
    }
    
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    if (!uuidRegex.test(value)) {
      return `${fieldName} must be a valid UUID`;
    }
    
    return null;
  }
  
  // Validate that a value is within a set of allowed values
  static validateEnum(value: string, fieldName: string, allowedValues: string[]): string | null {
    if (typeof value !== 'string') {
      return `${fieldName} must be a string`;
    }
    
    if (!allowedValues.includes(value)) {
      return `${fieldName} must be one of: ${allowedValues.join(', ')}`;
    }
    
    return null;
  }
  
  // Validate that a value is a number within bounds
  static validateNumber(value: any, fieldName: string, min: number = 0, max: number = Number.MAX_SAFE_INTEGER): string | null {
    const num = Number(value);
    if (isNaN(num)) {
      return `${fieldName} must be a number`;
    }
    
    if (num < min) {
      return `${fieldName} must be at least ${min}`;
    }
    
    if (num > max) {
      return `${fieldName} must be no more than ${max}`;
    }
    
    return null;
  }
  
  // Validate that a value is a boolean
  static validateBoolean(value: any, fieldName: string): string | null {
    if (typeof value !== 'boolean' && value !== 'true' && value !== 'false' && value !== 1 && value !== 0) {
      return `${fieldName} must be a boolean`;
    }
    
    return null;
  }
  
  // Validate email format
  static validateEmail(value: string, fieldName: string): string | null {
    if (typeof value !== 'string') {
      return `${fieldName} must be a string`;
    }
    
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(value)) {
      return `${fieldName} must be a valid email address`;
    }
    
    return null;
  }
  
  // Validate URL format
  static validateURL(value: string, fieldName: string): string | null {
    if (typeof value !== 'string') {
      return `${fieldName} must be a string`;
    }
    
    try {
      new URL(value);
      return null;
    } catch {
      return `${fieldName} must be a valid URL`;
    }
  }
  
  // Validate array
  static validateArray(value: any, fieldName: string, minItems: number = 0, maxItems: number = 100): string | null {
    if (!Array.isArray(value)) {
      return `${fieldName} must be an array`;
    }
    
    if (value.length < minItems) {
      return `${fieldName} must have at least ${minItems} items`;
    }
    
    if (value.length > maxItems) {
      return `${fieldName} must have no more than ${maxItems} items`;
    }
    
    return null;
  }
  
  // Validate object
  static validateObject(value: any, fieldName: string): string | null {
    if (typeof value !== 'object' || value === null || Array.isArray(value)) {
      return `${fieldName} must be an object`;
    }
    
    return null;
  }
  
  // Sanitize string input by removing potentially dangerous characters
  static sanitizeString(value: string): string {
    if (typeof value !== 'string') {
      return '';
    }
    
    // Remove null bytes and other potentially dangerous characters
    return value
      .replace(/\0/g, '') // Remove null bytes
      .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '') // Remove control characters
      .trim();
  }
  
  // Sanitize HTML/JS content
  static sanitizeHTML(value: string): string {
    if (typeof value !== 'string') {
      return '';
    }
    
    // Basic HTML sanitization
    return value
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#x27;');
  }
  
  // Validate and sanitize request body
  validateBody(request: FastifyRequest, reply: FastifyReply, done: DoneFuncWithErrOrRes): void {
    try {
      // Sanitize string fields in the body
      if (request.body && typeof request.body === 'object') {
        this.sanitizeObject(request.body as Record<string, any>);
      }
      
      done();
    } catch (error) {
      logger.error({ error }, 'Input validation error');
      reply.status(500).send({
        error: 'Internal Server Error',
        message: 'Input validation failed'
      });
      done(error as any);
    }
  }
  
  // Validate and sanitize request query parameters
  validateQuery(request: FastifyRequest, reply: FastifyReply, done: DoneFuncWithErrOrRes): void {
    try {
      // Sanitize string fields in the query
      if (request.query && typeof request.query === 'object') {
        this.sanitizeObject(request.query as Record<string, any>);
      }
      
      done();
    } catch (error) {
      logger.error({ error }, 'Input validation error');
      reply.status(500).send({
        error: 'Internal Server Error',
        message: 'Input validation failed'
      });
      done(error as any);
    }
  }
  
  // Validate and sanitize request parameters
  validateParams(request: FastifyRequest, reply: FastifyReply, done: DoneFuncWithErrOrRes): void {
    try {
      // Sanitize string fields in the params
      if (request.params && typeof request.params === 'object') {
        this.sanitizeObject(request.params as Record<string, any>);
      }
      
      done();
    } catch (error) {
      logger.error({ error }, 'Input validation error');
      reply.status(500).send({
        error: 'Internal Server Error',
        message: 'Input validation failed'
      });
      done(error as any);
    }
  }
  
  // Recursively sanitize an object
  private sanitizeObject(obj: Record<string, any>): void {
    for (const key in obj) {
      if (typeof obj[key] === 'string') {
        obj[key] = InputValidationMiddleware.sanitizeString(obj[key]);
      } else if (typeof obj[key] === 'object' && obj[key] !== null) {
        this.sanitizeObject(obj[key]);
      }
    }
  }
}