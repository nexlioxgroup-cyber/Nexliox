import { FastifyReply, FastifyRequest } from "fastify";
import { CustomError } from "../../domain/errors/CustomError";
import { StructuredLogger } from "../logging/logger";

export interface ErrorResponse {
  error: string;
  message: string;
  statusCode: number;
  details?: Record<string, any>;
  timestamp: string;
  path?: string;
}

export function handleErrorResponse(
  error: any,
  request: FastifyRequest,
  reply: FastifyReply,
): void {
  // Log the error
  StructuredLogger.error("Request error", {
    error: error.message,
    stack: error.stack,
    url: request.url,
    method: request.method,
    params: request.params,
    body: request.body,
  });

  // Handle custom errors
  if (error instanceof CustomError) {
    const errorResponse: ErrorResponse = {
      error: error.name,
      message: error.message,
      statusCode: error.statusCode,
      details: error.details,
      timestamp: new Date().toISOString(),
      path: request.url,
    };

    reply.status(error.statusCode).send(errorResponse);
    return;
  }

  // Handle validation errors from Zod
  if (error.name === "ZodError") {
    const errorResponse: ErrorResponse = {
      error: "ValidationError",
      message: "Validation failed",
      statusCode: 400,
      details: {
        issues: error.errors,
      },
      timestamp: new Date().toISOString(),
      path: request.url,
    };

    reply.status(400).send(errorResponse);
    return;
  }

  // Handle generic errors
  const errorResponse: ErrorResponse = {
    error: "InternalServerError",
    message: "An unexpected error occurred",
    statusCode: 500,
    timestamp: new Date().toISOString(),
    path: request.url,
  };

  reply.status(500).send(errorResponse);
}
