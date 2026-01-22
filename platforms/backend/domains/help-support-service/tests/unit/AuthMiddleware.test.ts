import { describe, it, expect, beforeEach } from '@jest/globals';
import { AuthMiddleware } from '../../src/infrastructure/security/AuthMiddleware';
import { RBACService, UserRole, Permission } from '../../src/infrastructure/security/RBACService';

// Mock Fastify request and reply objects
const mockRequest = {
  headers: {}
} as any;

const mockReply = {
  status: jest.fn().mockReturnThis(),
  send: jest.fn()
} as any;

const mockDone = jest.fn();

describe('AuthMiddleware', () => {
  let authMiddleware: AuthMiddleware;
  let rbacService: RBACService;

  beforeEach(() => {
    rbacService = new RBACService();
    authMiddleware = new AuthMiddleware(rbacService);
    jest.clearAllMocks();
  });

  describe('authenticate', () => {
    it('should authenticate a user with valid mock headers', async () => {
      // Set up mock request with valid user data
      mockRequest.headers = {
        'x-mock-user-id': 'user-123',
        'x-mock-user-role': 'user'
      };

      await new Promise((resolve) => {
        authMiddleware.authenticate(mockRequest, mockReply, () => {
          resolve(null);
        });
      });

      // Check that done was called (authentication successful)
      expect(mockRequest.user).toBeDefined();
      expect(mockRequest.user.id).toBe('user-123');
      expect(mockRequest.user.role).toBe(UserRole.USER);
    });

    it('should reject a request without authentication headers', async () => {
      // Set up mock request without user data
      mockRequest.headers = {};

      await new Promise((resolve) => {
        authMiddleware.authenticate(mockRequest, mockReply, () => {
          resolve(null);
        });
      });

      // Check that reply.status(401) was called
      expect(mockReply.status).toHaveBeenCalledWith(401);
      expect(mockReply.send).toHaveBeenCalledWith({ error: 'Unauthorized: Missing or invalid authentication' });
    });
  });

  describe('authorize', () => {
    it('should authorize a user with the required permission', async () => {
      // Set up mock request with user data
      mockRequest.user = {
        id: 'user-123',
        role: UserRole.AGENT
      };

      const authorizeMiddleware = authMiddleware.authorize(Permission.UPDATE_TICKET);
      
      await new Promise((resolve) => {
        authorizeMiddleware(mockRequest, mockReply, () => {
          resolve(null);
        });
      });

      // Check that done was called (authorization successful)
      expect(mockDone).toHaveBeenCalled();
    });

    it('should reject a user without the required permission', async () => {
      // Set up mock request with user data
      mockRequest.user = {
        id: 'user-123',
        role: UserRole.USER
      };

      const authorizeMiddleware = authMiddleware.authorize(Permission.DELETE_TICKET);
      
      await new Promise((resolve) => {
        authorizeMiddleware(mockRequest, mockReply, () => {
          resolve(null);
        });
      });

      // Check that reply.status(403) was called
      expect(mockReply.status).toHaveBeenCalledWith(403);
      expect(mockReply.send).toHaveBeenCalledWith({ error: 'Forbidden: Insufficient permissions' });
    });
  });

  describe('authorizeAny', () => {
    it('should authorize a user with any of the required permissions', async () => {
      // Set up mock request with user data
      mockRequest.user = {
        id: 'user-123',
        role: UserRole.AGENT
      };

      const authorizeMiddleware = authMiddleware.authorizeAny([
        Permission.DELETE_TICKET,
        Permission.UPDATE_TICKET
      ]);
      
      await new Promise((resolve) => {
        authorizeMiddleware(mockRequest, mockReply, () => {
          resolve(null);
        });
      });

      // Check that done was called (authorization successful)
      expect(mockDone).toHaveBeenCalled();
    });

    it('should reject a user without any of the required permissions', async () => {
      // Set up mock request with user data
      mockRequest.user = {
        id: 'user-123',
        role: UserRole.USER
      };

      const authorizeMiddleware = authMiddleware.authorizeAny([
        Permission.DELETE_TICKET,
        Permission.CREATE_SLA_POLICY
      ]);
      
      await new Promise((resolve) => {
        authorizeMiddleware(mockRequest, mockReply, () => {
          resolve(null);
        });
      });

      // Check that reply.status(403) was called
      expect(mockReply.status).toHaveBeenCalledWith(403);
      expect(mockReply.send).toHaveBeenCalledWith({ error: 'Forbidden: Insufficient permissions' });
    });
  });

  describe('authorizeAll', () => {
    it('should authorize a user with all of the required permissions', async () => {
      // Set up mock request with user data
      mockRequest.user = {
        id: 'user-123',
        role: UserRole.ADMIN
      };

      const authorizeMiddleware = authMiddleware.authorizeAll([
        Permission.CREATE_TICKET,
        Permission.READ_TICKET,
        Permission.UPDATE_TICKET,
        Permission.DELETE_TICKET
      ]);
      
      await new Promise((resolve) => {
        authorizeMiddleware(mockRequest, mockReply, () => {
          resolve(null);
        });
      });

      // Check that done was called (authorization successful)
      expect(mockDone).toHaveBeenCalled();
    });

    it('should reject a user without all of the required permissions', async () => {
      // Set up mock request with user data
      mockRequest.user = {
        id: 'user-123',
        role: UserRole.AGENT
      };

      const authorizeMiddleware = authMiddleware.authorizeAll([
        Permission.CREATE_TICKET,
        Permission.DELETE_TICKET
      ]);
      
      await new Promise((resolve) => {
        authorizeMiddleware(mockRequest, mockReply, () => {
          resolve(null);
        });
      });

      // Check that reply.status(403) was called
      expect(mockReply.status).toHaveBeenCalledWith(403);
      expect(mockReply.send).toHaveBeenCalledWith({ error: 'Forbidden: Insufficient permissions' });
    });
  });
});