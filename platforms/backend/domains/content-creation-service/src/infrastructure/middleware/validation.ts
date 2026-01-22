import { FastifyRequest, FastifyReply } from "fastify";
import { ZodSchema } from "zod";

export interface ValidationSchema {
  body?: ZodSchema;
  params?: ZodSchema;
  query?: ZodSchema;
}

export const validate = (schema: ValidationSchema) => {
  return async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      // Validate request body
      if (schema.body) {
        schema.body.parse(request.body);
      }

      // Validate request params
      if (schema.params) {
        schema.params.parse(request.params);
      }

      // Validate request query
      if (schema.query) {
        schema.query.parse(request.query);
      }

      return reply;
    } catch (error: any) {
      reply.status(400).send({
        error: "Validation failed",
        details: error.errors || error.message,
      });
      return reply;
    }
  };
};
