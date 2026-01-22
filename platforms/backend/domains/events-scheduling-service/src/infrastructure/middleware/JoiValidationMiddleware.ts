import { FastifyRequest, FastifyReply } from 'fastify';
import Joi from 'joi';
import { ValidationError } from '../errors/CustomErrors';

export interface JoiValidationSchema {
  body?: Joi.ObjectSchema;
  params?: Joi.ObjectSchema;
  query?: Joi.ObjectSchema;
}

export function validateJoiRequest(schema: JoiValidationSchema) {
  return async (request: FastifyRequest<any, any, any, any, any, any, any, any, any>, reply: FastifyReply<any, any, any, any, any, any, any, any, any>) => {
    try {
      // Validate body
      if (schema.body) {
        const { error, value } = schema.body.validate(request.body, { abortEarly: false });
        if (error) {
          const details = error.details.map(detail => ({
            field: detail.path.join('.'),
            message: detail.message
          }));
          throw new ValidationError('Validation failed', details);
        }
        // Update request body with validated values
        request.body = value;
      }

      // Validate params
      if (schema.params) {
        const { error, value } = schema.params.validate(request.params, { abortEarly: false });
        if (error) {
          const details = error.details.map(detail => ({
            field: detail.path.join('.'),
            message: detail.message
          }));
          throw new ValidationError('Validation failed', details);
        }
        // Update request params with validated values
        request.params = value;
      }

      // Validate query
      if (schema.query) {
        const { error, value } = schema.query.validate(request.query, { abortEarly: false });
        if (error) {
          const details = error.details.map(detail => ({
            field: detail.path.join('.'),
            message: detail.message
          }));
          throw new ValidationError('Validation failed', details);
        }
        // Update request query with validated values
        request.query = value;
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