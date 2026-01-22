import { describe, it, expect, beforeEach, afterEach } from '@jest/globals';
import fastify from 'fastify';
import { validateRequest, ValidationError, ValidationSchema } from '../../../src/infrastructure/middleware/ValidationMiddleware';

describe('ValidationMiddleware', () => {
  let app: any;

  beforeEach(() => {
    app = fastify({ logger: false });
  });

  afterEach(async () => {
    await app.close();
  });

  describe('validateRequest', () => {
    it('should validate required body fields', async () => {
      const schema: ValidationSchema = {
        body: {
          name: { required: true, type: 'string' },
          age: { required: true, type: 'number' }
        }
      };

      app.post('/test', { preHandler: validateRequest(schema) }, async (req: any, res: any) => {
        return { valid: true };
      });

      const response = await app.inject({
        method: 'POST',
        url: '/test',
        payload: { name: 'John' } // Missing required age field
      });

      expect(response.statusCode).toBe(400);
      const body = JSON.parse(response.body);
      expect(body.error.code).toBe('VALIDATION_ERROR');
      expect(body.error.message).toContain('Missing required field: age');
    });

    it('should validate field types', async () => {
      const schema: ValidationSchema = {
        body: {
          count: { required: true, type: 'number' }
        }
      };

      app.post('/test', { preHandler: validateRequest(schema) }, async (req: any, res: any) => {
        return { valid: true };
      });

      const response = await app.inject({
        method: 'POST',
        url: '/test',
        payload: { count: 'not-a-number' }
      });

      expect(response.statusCode).toBe(400);
      const body = JSON.parse(response.body);
      expect(body.error.code).toBe('VALIDATION_ERROR');
      expect(body.error.message).toContain('Invalid type for field count');
    });

    it('should validate string length constraints', async () => {
      const schema: ValidationSchema = {
        body: {
          username: { required: true, type: 'string', minLength: 3, maxLength: 20 }
        }
      };

      app.post('/test', { preHandler: validateRequest(schema) }, async (req: any, res: any) => {
        return { valid: true };
      });

      // Test min length validation
      const response1 = await app.inject({
        method: 'POST',
        url: '/test',
        payload: { username: 'ab' } // Too short
      });

      expect(response1.statusCode).toBe(400);
      const body1 = JSON.parse(response1.body);
      expect(body1.error.message).toContain('at least 3 characters long');

      // Test max length validation
      const response2 = await app.inject({
        method: 'POST',
        url: '/test',
        payload: { username: 'a'.repeat(25) } // Too long
      });

      expect(response2.statusCode).toBe(400);
      const body2 = JSON.parse(response2.body);
      expect(body2.error.message).toContain('no more than 20 characters long');
    });

    it('should validate number constraints', async () => {
      const schema: ValidationSchema = {
        body: {
          age: { required: true, type: 'number', min: 18, max: 120 }
        }
      };

      app.post('/test', { preHandler: validateRequest(schema) }, async (req: any, res: any) => {
        return { valid: true };
      });

      // Test min validation
      const response1 = await app.inject({
        method: 'POST',
        url: '/test',
        payload: { age: 10 } // Too low
      });

      expect(response1.statusCode).toBe(400);
      const body1 = JSON.parse(response1.body);
      expect(body1.error.message).toContain('at least 18');

      // Test max validation
      const response2 = await app.inject({
        method: 'POST',
        url: '/test',
        payload: { age: 150 } // Too high
      });

      expect(response2.statusCode).toBe(400);
      const body2 = JSON.parse(response2.body);
      expect(body2.error.message).toContain('no more than 120');
    });

    it('should validate enum values', async () => {
      const schema: ValidationSchema = {
        body: {
          status: { required: true, type: 'string', enum: ['active', 'inactive', 'pending'] }
        }
      };

      app.post('/test', { preHandler: validateRequest(schema) }, async (req: any, res: any) => {
        return { valid: true };
      });

      const response = await app.inject({
        method: 'POST',
        url: '/test',
        payload: { status: 'invalid' } // Not in enum
      });

      expect(response.statusCode).toBe(400);
      const body = JSON.parse(response.body);
      expect(body.error.message).toContain('must be one of: active, inactive, pending');
    });

    it('should validate pattern matching', async () => {
      const schema: ValidationSchema = {
        body: {
          email: { required: true, type: 'string', pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/ }
        }
      };

      app.post('/test', { preHandler: validateRequest(schema) }, async (req: any, res: any) => {
        return { valid: true };
      });

      const response = await app.inject({
        method: 'POST',
        url: '/test',
        payload: { email: 'invalid-email' } // Doesn't match pattern
      });

      expect(response.statusCode).toBe(400);
      const body = JSON.parse(response.body);
      expect(body.error.message).toContain('does not match the required pattern');
    });

    it('should validate required parameters', async () => {
      const schema: ValidationSchema = {
        params: {
          id: { required: true }
        }
      };

      app.get('/test/:id', { preHandler: validateRequest(schema) }, async (req: any, res: any) => {
        return { valid: true };
      });

      const response = await app.inject({
        method: 'GET',
        url: '/test/' // Missing id parameter
      });

      expect(response.statusCode).toBe(400);
      const body = JSON.parse(response.body);
      expect(body.error.code).toBe('VALIDATION_ERROR');
      expect(body.error.message).toContain('Missing required parameter: id');
    });

    it('should validate parameter types and constraints', async () => {
      const schema: ValidationSchema = {
        params: {
          id: { required: true, type: 'string', pattern: /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/ }
        }
      };

      app.get('/test/:id', { preHandler: validateRequest(schema) }, async (req: any, res: any) => {
        return { valid: true };
      });

      const response = await app.inject({
        method: 'GET',
        url: '/test/invalid-uuid' // Invalid UUID format
      });

      expect(response.statusCode).toBe(400);
      const body = JSON.parse(response.body);
      expect(body.error.message).toContain('does not match the required pattern');
    });

    it('should validate query parameters', async () => {
      const schema: ValidationSchema = {
        query: {
          limit: { required: true, type: 'number', min: 1, max: 100 }
        }
      };

      app.get('/test', { preHandler: validateRequest(schema) }, async (req: any, res: any) => {
        return { valid: true };
      });

      const response = await app.inject({
        method: 'GET',
        url: '/test?limit=abc' // Invalid type
      });

      expect(response.statusCode).toBe(400);
      const body = JSON.parse(response.body);
      expect(body.error.message).toContain('Invalid type for query parameter limit');
    });

    it('should pass validation when all requirements are met', async () => {
      const schema: ValidationSchema = {
        body: {
          name: { required: true, type: 'string', minLength: 2 },
          age: { required: true, type: 'number', min: 18 },
          email: { required: false, type: 'string', pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/ },
          status: { required: true, type: 'string', enum: ['active', 'inactive'] }
        },
        params: {
          id: { required: true, type: 'string', pattern: /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/ }
        },
        query: {
          limit: { required: false, type: 'number', min: 1, max: 100 }
        }
      };

      app.post('/test/:id', { preHandler: validateRequest(schema) }, async (req: any, res: any) => {
        return { valid: true, data: req.body };
      });

      const response = await app.inject({
        method: 'POST',
        url: '/test/123e4567-e89b-12d3-a456-426614174000',
        query: { limit: '50' },
        payload: { 
          name: 'John Doe', 
          age: 30,
          email: 'john@example.com',
          status: 'active'
        }
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body.valid).toBe(true);
    });
  });

  describe('ValidationError', () => {
    it('should create a ValidationError with proper properties', () => {
      const error = new ValidationError('Test error message', { field: 'test' });
      expect(error.name).toBe('ValidationError');
      expect(error.message).toBe('Test error message');
      expect(error.details).toEqual({ field: 'test' });
    });
  });
});