import { Pool } from 'pg';
import { SLAPolicyRepositoryImpl } from '../../../src/infrastructure/repositories/SLAPolicyRepositoryImpl';
import { SLAPolicy, SLATier } from '../../../src/domain/models/SLAPolicy';

// Mock the pg Pool
const mockQuery = jest.fn();
const mockPool = {
  query: mockQuery
} as unknown as Pool;

describe('SLAPolicyRepositoryImpl', () => {
  let slaPolicyRepository: SLAPolicyRepositoryImpl;

  beforeEach(() => {
    // Clear all mocks before each test
    jest.clearAllMocks();
    
    // Create a new instance of the repository with mock pool
    slaPolicyRepository = new SLAPolicyRepositoryImpl(mockPool);
  });

  describe('create', () => {
    it('should create a new SLA policy', async () => {
      // Arrange
      const policyData = {
        tier: SLATier.STANDARD,
        responseTimeTarget: 1440,
        resolutionTimeTarget: 72,
        queueId: 'queue-123'
      };
      
      const expectedResult = {
        id: 'policy-456',
        tier: 'standard',
        response_time_target: 1440,
        resolution_time_target: 72,
        queue_id: 'queue-123',
        created_at: new Date(),
        updated_at: new Date()
      };
      
      mockQuery.mockResolvedValue({ rows: [expectedResult] });

      // Act
      const result = await slaPolicyRepository.create(policyData);

      // Assert
      expect(result).toEqual({
        id: 'policy-456',
        tier: SLATier.STANDARD,
        responseTimeTarget: 1440,
        resolutionTimeTarget: 72,
        queueId: 'queue-123',
        createdAt: expectedResult.created_at,
        updatedAt: expectedResult.updated_at
      });
      
      expect(mockQuery).toHaveBeenCalledWith(
        expect.stringContaining('INSERT INTO sla_policies'),
        [
          policyData.tier,
          policyData.responseTimeTarget,
          policyData.resolutionTimeTarget,
          policyData.queueId
        ]
      );
    });
  });

  describe('findById', () => {
    it('should return an SLA policy when found', async () => {
      // Arrange
      const policyId = 'policy-456';
      const dbResult = {
        id: policyId,
        tier: 'standard',
        response_time_target: 1440,
        resolution_time_target: 72,
        queue_id: 'queue-123',
        created_at: new Date(),
        updated_at: new Date()
      };
      
      mockQuery.mockResolvedValue({ rows: [dbResult] });

      // Act
      const result = await slaPolicyRepository.findById(policyId);

      // Assert
      expect(result).toEqual({
        id: policyId,
        tier: SLATier.STANDARD,
        responseTimeTarget: 1440,
        resolutionTimeTarget: 72,
        queueId: 'queue-123',
        createdAt: dbResult.created_at,
        updatedAt: dbResult.updated_at
      });
      
      expect(mockQuery).toHaveBeenCalledWith(
        'SELECT * FROM sla_policies WHERE id = $1',
        [policyId]
      );
    });

    it('should return null when SLA policy is not found', async () => {
      // Arrange
      const policyId = 'non-existent-policy';
      mockQuery.mockResolvedValue({ rows: [] });

      // Act
      const result = await slaPolicyRepository.findById(policyId);

      // Assert
      expect(result).toBeNull();
      expect(mockQuery).toHaveBeenCalledWith(
        'SELECT * FROM sla_policies WHERE id = $1',
        [policyId]
      );
    });
  });

  describe('findByTier', () => {
    it('should return an SLA policy by tier', async () => {
      // Arrange
      const tier = SLATier.PREMIUM;
      const dbResult = {
        id: 'policy-789',
        tier: 'premium',
        response_time_target: 60,
        resolution_time_target: 4,
        queue_id: 'queue-456',
        created_at: new Date(),
        updated_at: new Date()
      };
      
      mockQuery.mockResolvedValue({ rows: [dbResult] });

      // Act
      const result = await slaPolicyRepository.findByTier(tier);

      // Assert
      expect(result).toEqual({
        id: 'policy-789',
        tier: SLATier.PREMIUM,
        responseTimeTarget: 60,
        resolutionTimeTarget: 4,
        queueId: 'queue-456',
        createdAt: dbResult.created_at,
        updatedAt: dbResult.updated_at
      });
      
      expect(mockQuery).toHaveBeenCalledWith(
        'SELECT * FROM sla_policies WHERE tier = $1',
        [tier]
      );
    });

    it('should return null when SLA policy with tier is not found', async () => {
      // Arrange
      const tier = SLATier.VIP;
      mockQuery.mockResolvedValue({ rows: [] });

      // Act
      const result = await slaPolicyRepository.findByTier(tier);

      // Assert
      expect(result).toBeNull();
      expect(mockQuery).toHaveBeenCalledWith(
        'SELECT * FROM sla_policies WHERE tier = $1',
        [tier]
      );
    });
  });

  describe('findAll', () => {
    it('should return all SLA policies', async () => {
      // Arrange
      const dbResults = [
        {
          id: 'policy-456',
          tier: 'standard',
          response_time_target: 1440,
          resolution_time_target: 72,
          queue_id: 'queue-123',
          created_at: new Date(),
          updated_at: new Date()
        },
        {
          id: 'policy-789',
          tier: 'premium',
          response_time_target: 60,
          resolution_time_target: 4,
          queue_id: 'queue-456',
          created_at: new Date(),
          updated_at: new Date()
        }
      ];
      
      mockQuery.mockResolvedValue({ rows: dbResults });

      // Act
      const result = await slaPolicyRepository.findAll();

      // Assert
      expect(result).toHaveLength(2);
      expect(result[0].tier).toBe(SLATier.STANDARD);
      expect(result[1].tier).toBe(SLATier.PREMIUM);
      
      expect(mockQuery).toHaveBeenCalledWith(
        'SELECT * FROM sla_policies ORDER BY tier'
      );
    });
  });

  describe('update', () => {
    it('should update an SLA policy with partial data', async () => {
      // Arrange
      const policyId = 'policy-456';
      const updates = { responseTimeTarget: 720, resolutionTimeTarget: 24 };
      
      const dbResult = {
        id: policyId,
        tier: 'standard',
        response_time_target: 720,
        resolution_time_target: 24,
        queue_id: 'queue-123',
        created_at: new Date(),
        updated_at: new Date()
      };
      
      mockQuery.mockResolvedValue({ rows: [dbResult] });

      // Act
      const result = await slaPolicyRepository.update(policyId, updates);

      // Assert
      expect(result).toEqual({
        id: policyId,
        tier: SLATier.STANDARD,
        responseTimeTarget: 720,
        resolutionTimeTarget: 24,
        queueId: 'queue-123',
        createdAt: dbResult.created_at,
        updatedAt: dbResult.updated_at
      });
      
      expect(mockQuery).toHaveBeenCalledWith(
        expect.stringContaining('UPDATE sla_policies'),
        [
          720, // responseTimeTarget
          24, // resolutionTimeTarget
          policyId // for WHERE clause
        ]
      );
    });
  });
});