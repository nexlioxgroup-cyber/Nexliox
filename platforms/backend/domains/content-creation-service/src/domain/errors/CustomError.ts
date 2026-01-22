export class CustomError extends Error {
  constructor(
    public readonly name: string,
    public readonly message: string,
    public readonly statusCode: number,
    public readonly details?: Record<string, any>,
  ) {
    super(message);
    this.name = name;
    Object.setPrototypeOf(this, new.target.prototype);
  }
}

// Specific error types
export class ValidationError extends CustomError {
  constructor(message: string, details?: Record<string, any>) {
    super("ValidationError", message, 400, details);
  }
}

export class AuthenticationError extends CustomError {
  constructor(message: string = "Authentication required") {
    super("AuthenticationError", message, 401);
  }
}

export class AuthorizationError extends CustomError {
  constructor(message: string = "Insufficient permissions") {
    super("AuthorizationError", message, 403);
  }
}

export class NotFoundError extends CustomError {
  constructor(message: string, details?: Record<string, any>) {
    super("NotFoundError", message, 404, details);
  }
}

export class ConflictError extends CustomError {
  constructor(message: string, details?: Record<string, any>) {
    super("ConflictError", message, 409, details);
  }
}

export class InternalServerError extends CustomError {
  constructor(
    message: string = "Internal server error",
    details?: Record<string, any>,
  ) {
    super("InternalServerError", message, 500, details);
  }
}
