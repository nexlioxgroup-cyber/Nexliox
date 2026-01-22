import { FastifyRequest, FastifyReply } from 'fastify';
import { ValidationError } from '../errors/CustomErrors';

export interface FieldRules {
  required?: boolean;
  type?: 'string' | 'number' | 'boolean' | 'date' | 'uuid' | 'email';
  minLength?: number;
  maxLength?: number;
  min?: number;
  max?: number;
  pattern?: RegExp;
  enum?: any[];
}

export interface ValidationSchema {
  body?: Record<string, FieldRules>;
  params?: Record<string, FieldRules>;
  query?: Record<string, FieldRules>;
}

export function validateRequest(schema: ValidationSchema) {
  return async (request: FastifyRequest<any, any, any, any, any, any, any, any, any>, reply: FastifyReply<any, any, any, any, any, any, any, any, any>) => {
    try {
      // Validate body
      if (schema.body) {
        validateFields(request.body, schema.body, 'body');
      }

      // Validate params
      if (schema.params) {
        validateFields(request.params, schema.params, 'params');
      }

      // Validate query
      if (schema.query) {
        validateFields(request.query, schema.query, 'query');
      }

      // If validation passes, continue to the route handler
    } catch (error: any) {
      if (error instanceof ValidationError) {
        return reply.status(400).send({
          error: {
            code: error.code,
            message: error.message,
            details: error.details
          }
        });
      }
      
      // Handle unexpected errors
      return reply.status(500).send({
        error: {
          code: 'INTERNAL_ERROR',
          message: 'Internal Server Error'
        }
      });
    }
  };
}

function validateFields(data: any, rules: Record<string, FieldRules>, location: string) {
  for (const [field, fieldRules] of Object.entries(rules)) {
    const value = data ? data[field] : undefined;
    
    // Check required fields
    if (fieldRules.required && (value === undefined || value === null || value === '')) {
      throw new ValidationError(`Missing required ${location} field: ${field}`);
    }
    
    // Skip validation for optional fields that are not provided
    if (value === undefined || value === null) {
      continue;
    }
    
    // Type validation
    if (fieldRules.type) {
      switch (fieldRules.type) {
        case 'string':
          if (typeof value !== 'string') {
            throw new ValidationError(`${location}.${field} must be a string`);
          }
          break;
        case 'number':
          if (typeof value !== 'number' || isNaN(value)) {
            throw new ValidationError(`${location}.${field} must be a number`);
          }
          break;
        case 'boolean':
          if (typeof value !== 'boolean') {
            throw new ValidationError(`${location}.${field} must be a boolean`);
          }
          break;
        case 'date':
          if (!(value instanceof Date) && isNaN(Date.parse(value))) {
            throw new ValidationError(`${location}.${field} must be a valid date`);
          }
          break;
        case 'uuid':
          const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
          if (!uuidRegex.test(value)) {
            throw new ValidationError(`${location}.${field} must be a valid UUID`);
          }
          break;
        case 'email':
          const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
          if (!emailRegex.test(value)) {
            throw new ValidationError(`${location}.${field} must be a valid email address`);
          }
          break;
      }
    }
    
    // String validations
    if (typeof value === 'string') {
      if (fieldRules.minLength !== undefined && value.length < fieldRules.minLength) {
        throw new ValidationError(`${location}.${field} must be at least ${fieldRules.minLength} characters long`);
      }
      
      if (fieldRules.maxLength !== undefined && value.length > fieldRules.maxLength) {
        throw new ValidationError(`${location}.${field} must be no more than ${fieldRules.maxLength} characters long`);
      }
      
      if (fieldRules.pattern && !fieldRules.pattern.test(value)) {
        throw new ValidationError(`${location}.${field} does not match the required pattern`);
      }
    }
    
    // Number validations
    if (typeof value === 'number') {
      if (fieldRules.min !== undefined && value < fieldRules.min) {
        throw new ValidationError(`${location}.${field} must be greater than or equal to ${fieldRules.min}`);
      }
      
      if (fieldRules.max !== undefined && value > fieldRules.max) {
        throw new ValidationError(`${location}.${field} must be less than or equal to ${fieldRules.max}`);
      }
    }
    
    // Enum validation
    if (fieldRules.enum && !fieldRules.enum.includes(value)) {
      throw new ValidationError(`${location}.${field} must be one of: ${fieldRules.enum.join(', ')}`);
    }
  }
}