import { FastifyError, FastifyReply, FastifyRequest } from "fastify";

interface ErrorResponse {
  code: string;
  message: string;
  details?: Record<string, any>;
}

export function errorHandler(
  error: FastifyError,
  request: FastifyRequest,
  reply: FastifyReply,
) {
  // Log the error for debugging
  console.error("Error occurred:", {
    message: error.message,
    stack: error.stack,
    url: request.url,
    method: request.method,
    headers: request.headers,
    body: request.body,
  });

  // Handle validation errors
  if (error.validation) {
    const response: ErrorResponse = {
      code: "VALIDATION_ERROR",
      message: "Request validation failed",
      details: error.validation,
    };
    reply.status(400).send(response);
    return;
  }

  // Handle JWT errors
  if (error.name === "JsonWebTokenError") {
    const response: ErrorResponse = {
      code: "INVALID_TOKEN",
      message: "Invalid JWT token",
    };
    reply.status(401).send(response);
    return;
  }

  if (error.name === "TokenExpiredError") {
    const response: ErrorResponse = {
      code: "TOKEN_EXPIRED",
      message: "JWT token has expired",
    };
    reply.status(401).send(response);
    return;
  }

  // Handle database errors
  if (error.name === "ConnectionError" || error.name === "DatabaseError") {
    const response: ErrorResponse = {
      code: "DATABASE_ERROR",
      message: "Database connection failed",
    };
    reply.status(500).send(response);
    return;
  }

  // Handle not found errors
  if (error.statusCode === 404) {
    const response: ErrorResponse = {
      code: "NOT_FOUND",
      message: error.message || "Resource not found",
    };
    reply.status(404).send(response);
    return;
  }

  // Handle general errors
  const response: ErrorResponse = {
    code: error.code || "INTERNAL_ERROR",
    message: error.message || "Internal server error",
  };

  reply.status(error.statusCode || 500).send(response);
}
