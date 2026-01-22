import { FastifyRequest, FastifyReply } from 'fastify';

/**
 * Validation rule configuration for request validation
 * Defines the validation rules for a single field or parameter
 */
export interface ValidationRule {
  /** Whether the field/parameter is required */
  required?: boolean;
  /** Expected data type */
  type?: 'string' | 'number' | 'boolean' | 'object' | 'array';
  /** Minimum length for string values */
  minLength?: number;
  /** Maximum length for string values */
  maxLength?: number;
  /** Minimum value for number values */
  min?: number;
  /** Maximum value for number values */
  max?: number;
  /** Regular expression pattern for string validation */
  pattern?: RegExp;
  /** Enum of allowed values */
  enum?: any[];
}

/**
 * Schema definition for request validation
 * Defines validation rules for body, params, and query parameters
 */
export interface ValidationSchema {
  /** Validation rules for request body */
  body?: Record<string, ValidationRule>;
  /** Validation rules for URL parameters */
  params?: Record<string, ValidationRule>;
  /** Validation rules for query parameters */
  query?: Record<string, ValidationRule>;
}

/**
 * Custom error class for validation failures
 * Extends the base Error class with additional details
 */
export class ValidationError extends Error {
  /**
   * Creates a new ValidationError
   * @param message - Error message describing the validation failure
   * @param details - Optional additional details about the error
   */
  constructor(message: string, public details?: any) {
    super(message);
    this.name = 'ValidationError';
  }
}

/**
 * Middleware function for request validation
 * Validates request body, parameters, and query strings against the provided schema
 * 
 * @param schema - Validation schema defining rules for the request
 * @returns Fastify preHandler middleware function
 * 
 * @example
 * ```typescript
 * const schema: ValidationSchema = {
 *   body: {
 *     name: { required: true, type: 'string', minLength: 2 },
 *     age: { required: true, type: 'number', min: 18 }
 *   },
 *   params: {
 *     id: { required: true, type: 'string', pattern: /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/ }
 *   }
 * };
 * 
 * app.post('/users/:id', { preHandler: validateRequest(schema) }, handler);
 * ```
 */
export function validateRequest(schema: ValidationSchema) {
  return async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      // Validate body
      if (schema.body) {
        for (const [field, rules] of Object.entries(schema.body)) {
          if (rules.required && (!request.body || typeof request.body !== 'object' || !(field in request.body))) {
            throw new ValidationError(`Missing required field: ${field}`);
          }
          if (request.body && typeof request.body === 'object' && field in request.body) {
            const value = (request.body as Record<string, any>)[field];
            
            // Type validation
            if (rules.type && typeof value !== rules.type) {
              throw new ValidationError(`Invalid type for field ${field}: expected ${rules.type}, got ${typeof value}`);
            }
            
            // String validations
            if (typeof value === 'string') {
              if (rules.minLength && value.length < rules.minLength) {
                throw new ValidationError(`Field ${field} must be at least ${rules.minLength} characters long`);
              }
              if (rules.maxLength && value.length > rules.maxLength) {
                throw new ValidationError(`Field ${field} must be no more than ${rules.maxLength} characters long`);
              }
              if (rules.pattern && !rules.pattern.test(value)) {
                throw new ValidationError(`Field ${field} does not match the required pattern`);
              }
            }
            
            // Number validations
            if (typeof value === 'number') {
              if (rules.min && value < rules.min) {
                throw new ValidationError(`Field ${field} must be at least ${rules.min}`);
              }
              if (rules.max && value > rules.max) {
                throw new ValidationError(`Field ${field} must be no more than ${rules.max}`);
              }
            }
            
            // Enum validation
            if (rules.enum && !rules.enum.includes(value)) {
              throw new ValidationError(`Field ${field} must be one of: ${rules.enum.join(', ')}`);
            }
          }
        }
      }

      // Validate params
      if (schema.params) {
        for (const [param, rules] of Object.entries(schema.params)) {
          // Check if params object exists and is an object
          if (!request.params || typeof request.params !== 'object') {
            if (rules.required) {
              throw new ValidationError(`Missing required parameter: ${param}`);
            }
            continue;
          }
          
          // Check if parameter exists
          if (rules.required && !(param in request.params)) {
            throw new ValidationError(`Missing required parameter: ${param}`);
          }
          
          // Check if parameter is empty string (which means it's missing in the URL)
          if (rules.required && (request.params as Record<string, any>)[param] === '') {
            throw new ValidationError(`Missing required parameter: ${param}`);
          }
          
          // Validate parameter value if it exists
          if (param in request.params) {
            const value = (request.params as Record<string, any>)[param];
            
            // Type validation
            if (rules.type && typeof value !== rules.type) {
              throw new ValidationError(`Invalid type for parameter ${param}: expected ${rules.type}, got ${typeof value}`);
            }
            
            // String validations
            if (typeof value === 'string') {
              if (rules.minLength && value.length < rules.minLength) {
                throw new ValidationError(`Parameter ${param} must be at least ${rules.minLength} characters long`);
              }
              if (rules.maxLength && value.length > rules.maxLength) {
                throw new ValidationError(`Parameter ${param} must be no more than ${rules.maxLength} characters long`);
              }
              if (rules.pattern && !rules.pattern.test(value)) {
                throw new ValidationError(`Parameter ${param} does not match the required pattern`);
              }
            }
            
            // Enum validation
            if (rules.enum && !rules.enum.includes(value)) {
              throw new ValidationError(`Parameter ${param} must be one of: ${rules.enum.join(', ')}`);
            }
          }
        }
      }

      // Validate query
      if (schema.query) {
        for (const [queryParam, rules] of Object.entries(schema.query)) {
          if (rules.required && (!request.query || typeof request.query !== 'object' || !(queryParam in request.query))) {
            throw new ValidationError(`Missing required query parameter: ${queryParam}`);
          }
          
          // Validate query parameter value if it exists
          if (request.query && typeof request.query === 'object' && queryParam in request.query) {
            const value = (request.query as Record<string, any>)[queryParam];
            
            // Convert string numbers to actual numbers for validation
            let validatedValue = value;
            if (rules.type === 'number' && typeof value === 'string') {
              const numValue = Number(value);
              if (!isNaN(numValue)) {
                validatedValue = numValue;
              }
            }
            
            // Type validation
            if (rules.type && typeof validatedValue !== rules.type) {
              throw new ValidationError(`Invalid type for query parameter ${queryParam}: expected ${rules.type}, got ${typeof validatedValue}`);
            }
            
            // String validations
            if (typeof validatedValue === 'string') {
              if (rules.minLength && validatedValue.length < rules.minLength) {
                throw new ValidationError(`Query parameter ${queryParam} must be at least ${rules.minLength} characters long`);
              }
              if (rules.maxLength && validatedValue.length > rules.maxLength) {
                throw new ValidationError(`Query parameter ${queryParam} must be no more than ${rules.maxLength} characters long`);
              }
              if (rules.pattern && !rules.pattern.test(validatedValue)) {
                throw new ValidationError(`Query parameter ${queryParam} does not match the required pattern`);
              }
            }
            
            // Number validations
            if (typeof validatedValue === 'number') {
              if (rules.min && validatedValue < rules.min) {
                throw new ValidationError(`Query parameter ${queryParam} must be at least ${rules.min}`);
              }
              if (rules.max && validatedValue > rules.max) {
                throw new ValidationError(`Query parameter ${queryParam} must be no more than ${rules.max}`);
              }
            }
            
            // Enum validation
            if (rules.enum && !rules.enum.includes(validatedValue)) {
              throw new ValidationError(`Query parameter ${queryParam} must be one of: ${rules.enum.join(', ')}`);
            }
          }
        }
      }
    } catch (error: any) {
      if (error instanceof ValidationError) {
        return reply.status(400).send({
          error: {
            code: 'VALIDATION_ERROR',
            message: error.message,
            details: error.details
          }
        });
      }
      throw error;
    }
  };
}