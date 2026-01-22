import { z } from "zod";
import { FastifyRequest, FastifyReply } from "fastify";

// Validation schemas
export const createCommunitySchema = z.object({
  body: z.object({
    name: z.string().min(1).max(255),
    description: z.string().max(1000).optional(),
    type: z.enum(["public", "private", "premium"]),
    joinFee: z.number().min(0).optional(),
    currency: z.string().optional(),
  }),
});

export const updateCommunitySchema = z.object({
  body: z.object({
    name: z.string().min(1).max(255).optional(),
    description: z.string().max(1000).optional(),
    joinFee: z.number().min(0).optional(),
    currency: z.string().optional(),
    status: z.enum(["active", "inactive", "archived"]).optional(),
  }),
});

export const convertToPremiumSchema = z.object({
  body: z.object({
    joinFee: z.number().min(0),
    currency: z.string(),
  }),
});

export const sendChatMessageSchema = z.object({
  body: z.object({
    message: z.string().min(1).max(1000),
  }),
});

// Validation middleware
export function validateSchema(schema: z.ZodObject<any>) {
  return async function (request: FastifyRequest, reply: FastifyReply) {
    try {
      schema.parse(request);
    } catch (error) {
      if (error instanceof z.ZodError) {
        reply.status(400).send({
          code: "VALIDATION_ERROR",
          message: "Request validation failed",
          details: error.errors,
        });
        return;
      }
      throw error;
    }
  };
}
