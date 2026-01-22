import fastify from 'fastify';
import { Pool } from 'pg';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

// Import application components
import { HelpSupportServiceImpl } from '../../src/application/services/HelpSupportServiceImpl';
import { TicketRepositoryImpl } from '../../src/infrastructure/repositories/TicketRepositoryImpl';
import { TicketCommentRepositoryImpl } from '../../src/infrastructure/repositories/TicketCommentRepositoryImpl';
import { SLAPolicyRepositoryImpl } from '../../src/infrastructure/repositories/SLAPolicyRepositoryImpl';
import { SupportAuditRepositoryImpl } from '../../src/infrastructure/repositories/SupportAuditRepositoryImpl';
import { HelpSupportController } from '../../src/presentation/controllers/HelpSupportController';
import { RBACService } from '../../src/infrastructure/security/RBACService';

// Import models
import { SLATier } from '../../src/domain/models/SLAPolicy';

// Mock the database pool for integration tests
jest.mock('pg', () => {
  const mPool = {
    query: jest.fn(),
    connect: jest.fn(),
    on: jest.fn()
  };
  return { Pool: jest.fn(() => mPool) };
});

describe('SLA Policy API Integration Tests', () => {
  let app: any;
  let slaPolicyRepository: SLAPolicyRepositoryImpl;
  let helpSupportService: HelpSupportServiceImpl;
  let helpSupportController: HelpSupportController;

  beforeAll(() => {
    // Create Fastify app instance
    app = fastify({ logger: false });
    
    // Create mock database pool
    const dbPool = new Pool() as any;
    
    // Create repositories
    const ticketRepository = new TicketRepositoryImpl(dbPool);
    const ticketCommentRepository = new TicketCommentRepositoryImpl(dbPool);
    slaPolicyRepository = new SLAPolicyRepositoryImpl(dbPool);
    const supportAuditRepository = new SupportAuditRepositoryImpl(dbPool);
    
    // Create services
    helpSupportService = new HelpSupportServiceImpl(
      ticketRepository,
      ticketCommentRepository,
      slaPolicyRepository,
      supportAuditRepository
    );
    
    // Create security components
    const rbacService = new RBACService();
    
    // Create controllers
    helpSupportController = new HelpSupportController(helpSupportService);
    
    // Register RBAC service with Fastify instance
    app.decorate('rbacService', rbacService);
    
    // Register routes
    helpSupportController.registerRoutes(app);
  });

  describe('POST /support/sla-policies', () => {
    it('should create a new SLA policy with valid data', async () => {
      // Arrange
      const policyData = {
        tier: SLATier.STANDARD,
        responseTimeTarget: 1440,
        resolutionTimeTarget: 72,
        queueId: 'queue-123'
      };
      
      const createdPolicy = {
        id: 'policy-456',
        tier: SLATier.STANDARD,
        responseTimeTarget: 1440,
        resolutionTimeTarget: 72,
        queueId: 'queue-123',
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      // Mock repository response
      (slaPolicyRepository.create as jest.Mock).mockResolvedValue(createdPolicy);

      // Act
      const response = await app.inject({
        method: 'POST',
        url: '/support/sla-policies',
        payload: policyData,
        headers: {
          'x-user-role': 'admin'
        }
      });

      // Assert
      expect(response.statusCode).toBe(201);
      const responseBody = JSON.parse(response.body);
      expect(responseBody.policy).toEqual(expect.objectContaining({
        id: 'policy-456',
        tier: SLATier.STANDARD,
        responseTimeTarget: 1440
      }));
    });

    it('should return 403 for non-admin users trying to create SLA policy', async () => {
      // Arrange
      const policyData = {
        tier: SLATier.STANDARD,
        responseTimeTarget: 1440,
        resolutionTimeTarget: 72,
        queueId: 'queue-123'
      };

      // Act
      const response = await app.inject({
        method: 'POST',
        url: '/support/sla-policies',
        payload: policyData,
        headers: {
          'x-user-role': 'user'
        }
      });

      // Assert
      expect(response.statusCode).toBe(403);
    });

    it('should return 400 for invalid SLA policy data', async () => {
      // Arrange
      const invalidPolicyData = {
        tier: SLATier.STANDARD,
        responseTimeTarget: -1, // Invalid negative value
        resolutionTimeTarget: 72,
        queueId: 'queue-123'
      };

      // Act
      const response = await app.inject({
        method: 'POST',
        url: '/support/sla-policies',
        payload: invalidPolicyData,
        headers: {
          'x-user-role': 'admin'
        }
      });

      // Assert
      expect(response.statusCode).toBe(400);
      const responseBody = JSON.parse(response.body);
      expect(responseBody.error.code).toBe('VALIDATION_ERROR');
    });
  });

  describe('GET /support/sla-policies/:tier', () => {
    it('should retrieve an SLA policy by tier', async () => {
      // Arrange
      const tier = SLATier.PREMIUM;
      const policy = {
        id: 'policy-789',
        tier,
        responseTimeTarget: 60,
        resolutionTimeTarget: 4,
        queueId: 'queue-456',
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      // Mock repository response
      (slaPolicyRepository.findByTier as jest.Mock).mockResolvedValue(policy);

      // Act
      const response = await app.inject({
        method: 'GET',
        url: `/support/sla-policies/${tier}`,
        headers: {
          'x-user-role': 'agent'
        }
      });

      // Assert
      expect(response.statusCode).toBe(200);
      const responseBody = JSON.parse(response.body);
      expect(responseBody.policy).toEqual(expect.objectContaining({
        id: 'policy-789',
        tier: SLATier.PREMIUM,
        responseTimeTarget: 60
      }));
    });

    it('should return 404 for non-existent SLA policy tier', async () => {
      // Arrange
      const tier = SLATier.VIP;
      
      // Mock repository response
      (slaPolicyRepository.findByTier as jest.Mock).mockResolvedValue(null);

      // Act
      const response = await app.inject({
        method: 'GET',
        url: `/support/sla-policies/${tier}`,
        headers: {
          'x-user-role': 'agent'
        }
      });

      // Assert
      expect(response.statusCode).toBe(404);
    });
  });

  describe('GET /support/sla-policies', () => {
    it('should retrieve all SLA policies', async () => {
      // Arrange
      const policies = [
        {
          id: 'policy-456',
          tier: SLATier.STANDARD,
          responseTimeTarget: 1440,
          resolutionTimeTarget: 72,
          queueId: 'queue-123',
          createdAt: new Date(),
          updatedAt: new Date()
        },
        {
          id: 'policy-789',
          tier: SLATier.PREMIUM,
          responseTimeTarget: 60,
          resolutionTimeTarget: 4,
          queueId: 'queue-456',
          createdAt: new Date(),
          updatedAt: new Date()
        }
      ];
      
      // Mock repository response
      (slaPolicyRepository.findAll as jest.Mock).mockResolvedValue(policies);

      // Act
      const response = await app.inject({
        method: 'GET',
        url: '/support/sla-policies',
        headers: {
          'x-user-role': 'agent'
        }
      });

      // Assert
      expect(response.statusCode).toBe(200);
      const responseBody = JSON.parse(response.body);
      expect(responseBody.policies).toHaveLength(2);
      expect(responseBody.policies[0].tier).toBe(SLATier.STANDARD);
      expect(responseBody.policies[1].tier).toBe(SLATier.PREMIUM);
    });
  });

  describe('PATCH /support/sla-policies/:id', () => {
    it('should update an SLA policy with valid data', async () => {
      // Arrange
      const policyId = 'policy-456';
      const updateData = {
        responseTimeTarget: 720,
        resolutionTimeTarget: 24
      };
      
      const policy = {
        id: policyId,
        tier: SLATier.STANDARD,
        responseTimeTarget: 1440,
        resolutionTimeTarget: 72,
        queueId: 'queue-123',
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      const updatedPolicy = {
        ...policy,
        responseTimeTarget: 720,
        resolutionTimeTarget: 24,
        updatedAt: new Date()
      };
      
      // Mock repository responses
      (slaPolicyRepository.findById as jest.Mock).mockResolvedValue(policy);
      (slaPolicyRepository.update as jest.Mock).mockResolvedValue(updatedPolicy);

      // Act
      const response = await app.inject({
        method: 'PATCH',
        url: `/support/sla-policies/${policyId}`,
        payload: updateData,
        headers: {
          'x-user-role': 'admin'
        }
      });

      // Assert
      expect(response.statusCode).toBe(200);
      const responseBody = JSON.parse(response.body);
      expect(responseBody.policy).toEqual(expect.objectContaining({
        id: policyId,
        responseTimeTarget: 720,
        resolutionTimeTarget: 24
      }));
    });

    it('should return 403 for non-admin users trying to update SLA policy', async () => {
      // Arrange
      const policyId = 'policy-456';
      const updateData = {
        responseTimeTarget: 720
      };

      // Act
      const response = await app.inject({
        method: 'PATCH',
        url: `/support/sla-policies/${policyId}`,
        payload: updateData,
        headers: {
          'x-user-role': 'agent'
        }
      });

      // Assert
      expect(response.statusCode).toBe(403);
    });

    it('should return 404 for updating non-existent SLA policy', async () => {
      // Arrange
      const policyId = 'non-existent-policy';
      const updateData = {
        responseTimeTarget: 720
      };
      
      // Mock repository response
      (slaPolicyRepository.findById as jest.Mock).mockResolvedValue(null);

      // Act
      const response = await app.inject({
        method: 'PATCH',
        url: `/support/sla-policies/${policyId}`,
        payload: updateData,
        headers: {
          'x-user-role': 'admin'
        }
      });

      // Assert
      expect(response.statusCode).toBe(404);
    });
  });

  describe('DELETE /support/sla-policies/:id', () => {
    it('should delete an SLA policy', async () => {
      // Arrange
      const policyId = 'policy-456';
      
      const policy = {
        id: policyId,
        tier: SLATier.STANDARD,
        responseTimeTarget: 1440,
        resolutionTimeTarget: 72,
        queueId: 'queue-123',
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      // Mock repository responses
      (slaPolicyRepository.findById as jest.Mock).mockResolvedValue(policy);
      (slaPolicyRepository.delete as jest.Mock).mockResolvedValue(undefined);

      // Act
      const response = await app.inject({
        method: 'DELETE',
        url: `/support/sla-policies/${policyId}`,
        headers: {
          'x-user-role': 'admin'
        }
      });

      // Assert
      expect(response.statusCode).toBe(200);
      const responseBody = JSON.parse(response.body);
      expect(responseBody.message).toBe('SLA policy deleted successfully');
    });

    it('should return 403 for non-admin users trying to delete SLA policy', async () => {
      // Arrange
      const policyId = 'policy-456';

      // Act
      const response = await app.inject({
        method: 'DELETE',
        url: `/support/sla-policies/${policyId}`,
        headers: {
          'x-user-role': 'agent'
        }
      });

      // Assert
      expect(response.statusCode).toBe(403);
    });

    it('should return 404 for deleting non-existent SLA policy', async () => {
      // Arrange
      const policyId = 'non-existent-policy';
      
      // Mock repository response
      (slaPolicyRepository.findById as jest.Mock).mockResolvedValue(null);

      // Act
      const response = await app.inject({
        method: 'DELETE',
        url: `/support/sla-policies/${policyId}`,
        headers: {
          'x-user-role': 'admin'
        }
      });

      // Assert
      expect(response.statusCode).toBe(404);
    });
  });
});