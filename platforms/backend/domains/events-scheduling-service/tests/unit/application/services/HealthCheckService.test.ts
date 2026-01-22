import { HealthCheckService } from '../../../../src/application/services/HealthCheckService';

// Mock the pg module
jest.mock('pg', () => {
  return {
    Pool: jest.fn().mockImplementation(() => {
      return {
        query: jest.fn()
      };
    })
  };
});

describe('HealthCheckService', () => {
  let healthCheckService: HealthCheckService;
  let mockDb: any;

  beforeEach(() => {
    // Create a mock database pool
    const { Pool } = require('pg');
    mockDb = new Pool();

    healthCheckService = new HealthCheckService(mockDb);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('checkHealth', () => {
    it('should return healthy status when database is accessible', async () => {
      mockDb.query.mockResolvedValue({ rows: [] });

      const result = await healthCheckService.checkHealth();

      expect(result.status).toBe('ok');
      expect(result.service).toBe('events-scheduling');
      expect(result.version).toBe('1.0.0');
      expect(result.dependencies.database).toBe('ok');
      expect(mockDb.query).toHaveBeenCalledWith('SELECT 1');
    });

    it('should return error status when database is not accessible', async () => {
      mockDb.query.mockRejectedValue(new Error('Connection failed'));

      const result = await healthCheckService.checkHealth();

      expect(result.status).toBe('error');
      expect(result.service).toBe('events-scheduling');
      expect(result.version).toBe('1.0.0');
      expect(result.dependencies.database).toBe('error');
      expect(mockDb.query).toHaveBeenCalledWith('SELECT 1');
    });
  });
});