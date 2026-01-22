import { FastifyInstance, FastifyRequest, FastifyReply } from "fastify";
import { AuthService } from "../../application/services/AuthService";
import { User } from "../../domain/models/User";
import { AuthSession } from "../../domain/models/AuthSession";
import { OTPRequest } from "../../domain/models/OTPRequest";
import {
  AppError,
  ValidationError,
  AuthenticationError,
  AuthorizationError,
} from "../../local-error-handler";
interface SignupRequest {
  phone: string;
  password: string;
  email?: string;
  username?: string;
}

interface RequestOTPRequest {
  phone: string;
}

interface VerifyOTPRequest {
  phone: string;
  code: string;
}

interface LoginRequest {
  phone: string;
  password: string;
}

interface RefreshTokenRequest {
  refreshToken: string;
}

interface LogoutRequest {
  sessionId?: string;
}

interface OAuthCallbackRequest {
  provider: string;
  code: string;
  redirect_uri: string;
  state?: string;
}

interface PasswordResetRequest {
  email: string;
}

interface PasswordResetConfirmRequest {
  token: string;
  newPassword: string;
}

interface DsrExportRequest {
  userId: string;
}

interface DsrDeleteRequest {
  userId: string;
}

interface DsrAnonymizeRequest {
  userId: string;
}

interface DsrQueryParams {
  userId: string;
}

export class AuthController {
  private authService: AuthService;

  constructor(authService: AuthService) {
    this.authService = authService;
  }

  async registerRoutes(fastify: FastifyInstance) {
    // User registration
    fastify.post(
      "/auth/signup",
      async (
        request: FastifyRequest<{ Body: SignupRequest }>,
        reply: FastifyReply,
      ) => {
        try {
          const { phone, password, email, username } = request.body;

          // Validate inputs
          if (!phone) {
            throw new ValidationError("Phone number is required");
          }

          if (!password) {
            throw new ValidationError("Password is required");
          }

          // Get client IP
          const clientIp = request.ip || "unknown";

          // Register user
          const user = await this.authService.registerUser(
            phone,
            password,
            email,
            username,
            clientIp,
          );
          return reply.status(201).send({ user });
        } catch (error: any) {
          request.log.error(error);
          if (error instanceof AppError) {
            return reply.status(error.statusCode).send({
              success: false,
              error: {
                code: error.code,
                message: error.message,
                details: error.details,
              },
              statusCode: error.statusCode,
            });
          }

          if (error.message.includes("already exists")) {
            return reply.status(409).send({
              success: false,
              error: {
                code: "USER_EXISTS",
                message: "Phone number or email already exists",
              },
              statusCode: 409,
            });
          }

          return reply.status(500).send({
            success: false,
            error: {
              code: "INTERNAL_ERROR",
              message: "Failed to register user",
              details:
                process.env.NODE_ENV === "development"
                  ? error.message
                  : undefined,
            },
            statusCode: 500,
          });
        }
      },
    );

    // Request OTP
    fastify.post(
      "/auth/request-otp",
      async (
        request: FastifyRequest<{ Body: RequestOTPRequest }>,
        reply: FastifyReply,
      ) => {
        try {
          const { phone } = request.body;

          // Validate inputs
          if (!phone) {
            throw new ValidationError("Phone number is required");
          }

          const otpRequest = await this.authService.requestOTP(phone);
          return reply.status(201).send({ otpRequest });
        } catch (error: any) {
          request.log.error(error);
          if (error instanceof AppError) {
            return reply.status(error.statusCode).send({
              success: false,
              error: {
                code: error.code,
                message: error.message,
                details: error.details,
              },
              statusCode: error.statusCode,
            });
          }

          return reply.status(500).send({
            success: false,
            error: {
              code: "INTERNAL_ERROR",
              message: "Failed to request OTP",
              details:
                process.env.NODE_ENV === "development"
                  ? error.message
                  : undefined,
            },
            statusCode: 500,
          });
        }
      },
    );

    // Verify OTP
    fastify.post(
      "/auth/verify-otp",
      async (
        request: FastifyRequest<{ Body: VerifyOTPRequest }>,
        reply: FastifyReply,
      ) => {
        try {
          const { phone, code } = request.body;

          // Validate inputs
          if (!phone) {
            throw new ValidationError("Phone number is required");
          }

          if (!code) {
            throw new ValidationError("OTP code is required");
          }

          const verified = await this.authService.verifyOTP(phone, code);

          if (!verified) {
            throw new ValidationError("Invalid OTP");
          }

          return reply.send({ verified: true });
        } catch (error: any) {
          request.log.error(error);
          if (error instanceof AppError) {
            return reply.status(error.statusCode).send({
              success: false,
              error: {
                code: error.code,
                message: error.message,
                details: error.details,
              },
              statusCode: error.statusCode,
            });
          }

          if (error.message === "OTP request not found") {
            return reply.status(404).send({
              success: false,
              error: {
                code: "OTP_NOT_FOUND",
                message: "OTP request not found",
              },
              statusCode: 404,
            });
          }

          return reply.status(500).send({
            success: false,
            error: {
              code: "INTERNAL_ERROR",
              message: "Failed to verify OTP",
              details:
                process.env.NODE_ENV === "development"
                  ? error.message
                  : undefined,
            },
            statusCode: 500,
          });
        }
      },
    );

    // User login
    fastify.post(
      "/auth/login",
      async (
        request: FastifyRequest<{ Body: LoginRequest }>,
        reply: FastifyReply,
      ) => {
        try {
          const { phone, password } = request.body;

          // Validate inputs
          if (!phone) {
            throw new ValidationError("Phone number is required");
          }

          if (!password) {
            throw new ValidationError("Password is required");
          }

          // Check if login is blocked
          const isBlocked = await this.authService.isLoginBlocked(phone);
          if (isBlocked) {
            throw new AuthenticationError(
              "Account locked due to too many failed attempts",
            );
          }

          // Get client IP
          const clientIp = request.ip || "unknown";

          // Authenticate user
          const { user, session } = await this.authService.authenticateUser(
            phone,
            password,
            clientIp,
          );

          // The tokens are now generated in the authService
          const tokens = await this.authService.generateTokens(user, session);
          const { accessToken, refreshToken } = tokens;

          return reply.send({
            accessToken,
            refreshToken,
            user,
          });
        } catch (error: any) {
          request.log.error(error);
          if (error instanceof AppError) {
            return reply.status(error.statusCode).send({
              success: false,
              error: {
                code: error.code,
                message: error.message,
                details: error.details,
              },
              statusCode: error.statusCode,
            });
          }

          if (error.message === "Invalid credentials") {
            // Record failed login attempt
            await this.authService.recordFailedLogin(
              request.body.phone,
              "ip-not-available",
              "user-agent-not-available",
            );
            return reply.status(401).send({
              success: false,
              error: {
                code: "INVALID_CREDENTIALS",
                message: "Invalid credentials",
              },
              statusCode: 401,
            });
          }

          return reply.status(500).send({
            success: false,
            error: {
              code: "INTERNAL_ERROR",
              message: "Failed to authenticate user",
              details:
                process.env.NODE_ENV === "development"
                  ? error.message
                  : undefined,
            },
            statusCode: 500,
          });
        }
      },
    );

    // Refresh access token
    fastify.post(
      "/auth/token/refresh",
      async (
        request: FastifyRequest<{ Body: RefreshTokenRequest }>,
        reply: FastifyReply,
      ) => {
        try {
          const { refreshToken } = request.body;

          // Validate input
          if (!refreshToken) {
            throw new ValidationError("Refresh token is required");
          }

          const tokens = await this.authService.refreshToken(refreshToken);
          return reply.send(tokens);
        } catch (error: any) {
          request.log.error(error);
          if (error instanceof AppError) {
            return reply.status(error.statusCode).send({
              success: false,
              error: {
                code: error.code,
                message: error.message,
                details: error.details,
              },
              statusCode: error.statusCode,
            });
          }

          if (error.message === "Invalid or expired refresh token") {
            return reply.status(401).send({
              success: false,
              error: {
                code: "INVALID_REFRESH_TOKEN",
                message: "Invalid or expired refresh token",
              },
              statusCode: 401,
            });
          }

          return reply.status(500).send({
            success: false,
            error: {
              code: "INTERNAL_ERROR",
              message: "Failed to refresh token",
              details:
                process.env.NODE_ENV === "development"
                  ? error.message
                  : undefined,
            },
            statusCode: 500,
          });
        }
      },
    );

    // User logout
    fastify.post(
      "/auth/logout",
      async (
        request: FastifyRequest<{ Body: LogoutRequest }>,
        reply: FastifyReply,
      ) => {
        try {
          const { sessionId } = request.body;
          if (sessionId) {
            await this.authService.logoutUser(sessionId);
          }
          return reply.send({ message: "Logged out successfully" });
        } catch (error: any) {
          request.log.error(error);
          if (error instanceof AppError) {
            return reply.status(error.statusCode).send({
              success: false,
              error: {
                code: error.code,
                message: error.message,
                details: error.details,
              },
              statusCode: error.statusCode,
            });
          }

          return reply.status(500).send({
            success: false,
            error: {
              code: "INTERNAL_ERROR",
              message: "Failed to logout user",
              details:
                process.env.NODE_ENV === "development"
                  ? error.message
                  : undefined,
            },
            statusCode: 500,
          });
        }
      },
    );

    // Get user sessions
    fastify.get(
      "/auth/sessions",
      {
        preHandler: async (request: FastifyRequest, reply: FastifyReply) => {
          try {
            const authHeader = request.headers.authorization;

            if (!authHeader || !authHeader.startsWith("Bearer ")) {
              throw new AuthenticationError(
                "Missing or invalid authorization header",
              );
            }

            const token = authHeader.substring(7);
            const decoded = this.authService.verifyAccessToken(token);

            if (!decoded) {
              throw new AuthenticationError("Invalid or expired token");
            }

            // Add userId to request object
            (request as any).userId = decoded.userId;
          } catch (error: any) {
            if (error instanceof AppError) {
              return reply.status(error.statusCode).send({
                success: false,
                error: {
                  code: error.code,
                  message: error.message,
                  details: error.details,
                },
                statusCode: error.statusCode,
              });
            }

            return reply.status(401).send({
              success: false,
              error: {
                code: "INVALID_TOKEN",
                message: "Invalid token",
              },
              statusCode: 401,
            });
          }
        },
      },
      async (request: FastifyRequest, reply: FastifyReply) => {
        try {
          const userId = (request as any).userId;
          const sessions = await this.authService.getUserSessions(userId);
          return reply.send({ sessions });
        } catch (error: any) {
          request.log.error(error);
          if (error instanceof AppError) {
            return reply.status(error.statusCode).send({
              success: false,
              error: {
                code: error.code,
                message: error.message,
                details: error.details,
              },
              statusCode: error.statusCode,
            });
          }

          return reply.status(500).send({
            success: false,
            error: {
              code: "INTERNAL_ERROR",
              message: "Failed to retrieve user sessions",
              details:
                process.env.NODE_ENV === "development"
                  ? error.message
                  : undefined,
            },
            statusCode: 500,
          });
        }
      },
    );

    // OAuth callback
    fastify.get(
      "/auth/oauth/callback",
      async (
        request: FastifyRequest<{ Querystring: OAuthCallbackRequest }>,
        reply: FastifyReply,
      ) => {
        try {
          const { provider, code, redirect_uri, state } = request.query;

          // Validate provider
          if (!provider || !["google", "facebook"].includes(provider)) {
            throw new ValidationError("Invalid OAuth provider");
          }

          // Validate code
          if (!code) {
            throw new ValidationError("Authorization code is required");
          }

          // Validate redirect_uri
          if (!redirect_uri) {
            throw new ValidationError("Redirect URI is required");
          }

          // Process OAuth callback
          const result = await this.authService.processOAuthCallback(
            provider,
            code,
            redirect_uri,
            state,
          );

          return reply.send(result);
        } catch (error: any) {
          request.log.error(error);
          if (error instanceof AppError) {
            return reply.status(error.statusCode).send({
              success: false,
              error: {
                code: error.code,
                message: error.message,
                details: error.details,
              },
              statusCode: error.statusCode,
            });
          }

          if (error.message === "Invalid OAuth code") {
            return reply.status(400).send({
              success: false,
              error: {
                code: "INVALID_OAUTH_CODE",
                message: "Invalid OAuth code",
              },
              statusCode: 400,
            });
          }

          return reply.status(500).send({
            success: false,
            error: {
              code: "INTERNAL_ERROR",
              message: "Failed to process OAuth callback",
              details:
                process.env.NODE_ENV === "development"
                  ? error.message
                  : undefined,
            },
            statusCode: 500,
          });
        }
      },
    );

    // Password reset request
    fastify.post(
      "/auth/password/reset-request",
      async (
        request: FastifyRequest<{ Body: PasswordResetRequest }>,
        reply: FastifyReply,
      ) => {
        try {
          const { email } = request.body;

          // Validate email
          if (!email) {
            throw new ValidationError("Email is required");
          }

          // Validate email format
          const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
          if (!emailRegex.test(email)) {
            throw new ValidationError("Invalid email format");
          }

          // Process password reset request
          await this.authService.requestPasswordReset(email);

          return reply.send({ message: "Password reset email sent" });
        } catch (error: any) {
          request.log.error(error);
          if (error instanceof AppError) {
            return reply.status(error.statusCode).send({
              success: false,
              error: {
                code: error.code,
                message: error.message,
                details: error.details,
              },
              statusCode: error.statusCode,
            });
          }

          if (error.message === "User not found") {
            // We don't reveal if user exists for security reasons
            return reply.send({ message: "Password reset email sent" });
          }

          return reply.status(500).send({
            success: false,
            error: {
              code: "INTERNAL_ERROR",
              message: "Failed to process password reset request",
              details:
                process.env.NODE_ENV === "development"
                  ? error.message
                  : undefined,
            },
            statusCode: 500,
          });
        }
      },
    );

    // Password reset confirmation
    fastify.post(
      "/auth/password/reset",
      async (
        request: FastifyRequest<{ Body: PasswordResetConfirmRequest }>,
        reply: FastifyReply,
      ) => {
        try {
          const { token, newPassword } = request.body;

          // Validate inputs
          if (!token) {
            throw new ValidationError("Reset token is required");
          }

          if (!newPassword || newPassword.length < 8) {
            throw new ValidationError(
              "Password must be at least 8 characters long",
            );
          }

          // Process password reset
          await this.authService.resetPassword(token, newPassword);

          return reply.send({ message: "Password reset successfully" });
        } catch (error: any) {
          request.log.error(error);
          if (error instanceof AppError) {
            return reply.status(error.statusCode).send({
              success: false,
              error: {
                code: error.code,
                message: error.message,
                details: error.details,
              },
              statusCode: error.statusCode,
            });
          }

          if (error.message === "Invalid or expired reset token") {
            return reply.status(400).send({
              success: false,
              error: {
                code: "INVALID_RESET_TOKEN",
                message: "Invalid or expired reset token",
              },
              statusCode: 400,
            });
          }

          return reply.status(500).send({
            success: false,
            error: {
              code: "INTERNAL_ERROR",
              message: "Failed to reset password",
              details:
                process.env.NODE_ENV === "development"
                  ? error.message
                  : undefined,
            },
            statusCode: 500,
          });
        }
      },
    );

    // DSR endpoints for GDPR compliance
    // Export user data
    fastify.get(
      "/dsr/export",
      async (
        request: FastifyRequest<{ Querystring: DsrQueryParams }>,
        reply: FastifyReply,
      ) => {
        try {
          // In a real implementation, we would authenticate the request
          // For now, we'll just check if userId is provided
          const { userId } = request.query;

          if (!userId) {
            throw new ValidationError("User ID is required");
          }

          // In a real implementation, this would call the centralized DSR service
          // For now, we'll simulate the export
          const exportData = [
            {
              service: "auth",
              data: {
                message: "User data export would be generated here",
                userId: userId,
              },
            },
          ];

          return reply.send({
            success: true,
            data: exportData,
            message:
              "Data export initiated. You will receive an email when ready.",
          });
        } catch (error: any) {
          request.log.error(error);
          if (error instanceof AppError) {
            return reply.status(error.statusCode).send({
              success: false,
              error: {
                code: error.code,
                message: error.message,
                details: error.details,
              },
              statusCode: error.statusCode,
            });
          }

          return reply.status(500).send({
            success: false,
            error: {
              code: "INTERNAL_ERROR",
              message: "Failed to process data export request",
              details:
                process.env.NODE_ENV === "development"
                  ? error.message
                  : undefined,
            },
            statusCode: 500,
          });
        }
      },
    );

    // Delete user data (right to be forgotten)
    fastify.post(
      "/dsr/delete",
      async (
        request: FastifyRequest<{ Body: DsrDeleteRequest }>,
        reply: FastifyReply,
      ) => {
        try {
          const { userId } = request.body;

          if (!userId) {
            throw new ValidationError("User ID is required");
          }

          // In a real implementation, this would call the centralized DSR service
          // For now, we'll simulate the deletion
          console.log(`User ${userId} requested data deletion`);

          return reply.send({
            success: true,
            message:
              "Data deletion request submitted. This process may take up to 30 days.",
          });
        } catch (error: any) {
          request.log.error(error);
          if (error instanceof AppError) {
            return reply.status(error.statusCode).send({
              success: false,
              error: {
                code: error.code,
                message: error.message,
                details: error.details,
              },
              statusCode: error.statusCode,
            });
          }

          return reply.status(500).send({
            success: false,
            error: {
              code: "INTERNAL_ERROR",
              message: "Failed to process data deletion request",
              details:
                process.env.NODE_ENV === "development"
                  ? error.message
                  : undefined,
            },
            statusCode: 500,
          });
        }
      },
    );

    // Anonymize user data
    fastify.post(
      "/dsr/anonymize",
      async (
        request: FastifyRequest<{ Body: DsrAnonymizeRequest }>,
        reply: FastifyReply,
      ) => {
        try {
          const { userId } = request.body;

          if (!userId) {
            throw new ValidationError("User ID is required");
          }

          // In a real implementation, this would call the centralized DSR service
          // For now, we'll simulate the anonymization
          console.log(`User ${userId} requested data anonymization`);

          return reply.send({
            success: true,
            message: "Data anonymization request submitted.",
          });
        } catch (error: any) {
          request.log.error(error);
          if (error instanceof AppError) {
            return reply.status(error.statusCode).send({
              success: false,
              error: {
                code: error.code,
                message: error.message,
                details: error.details,
              },
              statusCode: error.statusCode,
            });
          }

          return reply.status(500).send({
            success: false,
            error: {
              code: "INTERNAL_ERROR",
              message: "Failed to process data anonymization request",
              details:
                process.env.NODE_ENV === "development"
                  ? error.message
                  : undefined,
            },
            statusCode: 500,
          });
        }
      },
    );
  }
}
