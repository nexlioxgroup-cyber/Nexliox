import { DSRService } from '../../src/application/services/DSRService';

// Mock repositories
const mockDSRRepository = {
  findById: jest.fn(),
  findByUserId: jest.fn(),
  create: jest.fn(),
  update: jest.fn(),
  delete: jest.fn()
};

const mockUserSettingsRepository = {
  findByUserId: jest.fn(),
  create: jest.fn(),
  update: jest.fn(),
  delete: jest.fn()
};

const mockConsentAuditRepository = {
  findByUserId: jest.fn(),
  create: jest.fn(),
  deleteByUserId: jest.fn()
};

// Mock Redis client
const mockRedisClient = {
  get: jest.fn(),
  set: jest.fn(),
  del: jest.fn(),
  exists: jest.fn()
};

describe('DSRService - Region Retention Tests', () => {
  let dsrService: DSRService;

  beforeEach(() => {
    dsrService = new DSRService(
      mockDSRRepository as any,
      mockUserSettingsRepository as any,
      mockConsentAuditRepository as any,
      mockRedisClient as any
    );
    
    // Clear all mocks
    jest.clearAllMocks();
  });

  describe('checkRegionRetention', () => {
    it('should allow deletion when no retention rules exist', async () => {
      const userId = 'user-123';
      const region = 'US';
      
      mockRedisClient.get.mockResolvedValue(null);
      
      const result = await (dsrService as any).checkRegionRetention(userId, region);
      
      expect(result).toBe(true);
    });

    it('should block deletion when retention period has not expired', async () => {
      const userId = 'user-123';
      const region = 'US';
      const futureDate = new Date(Date.now() + 86400000); // 1 day in future
      
      mockRedisClient.get.mockImplementation((key: string) => {
        if (key === `retention:${region}:${userId}`) {
          return Promise.resolve(JSON.stringify({ until: futureDate.toISOString() }));
        }
        return Promise.resolve(null);
      });
      
      const result = await (dsrService as any).checkRegionRetention(userId, region);
      
      expect(result).toBe(false);
    });

    it('should allow deletion when retention period has expired', async () => {
      const userId = 'user-123';
      const region = 'US';
      const pastDate = new Date(Date.now() - 86400000); // 1 day in past
      
      mockRedisClient.get.mockImplementation((key: string) => {
        if (key === `retention:${region}:${userId}`) {
          return Promise.resolve(JSON.stringify({ until: pastDate.toISOString() }));
        }
        return Promise.resolve(null);
      });
      
      const result = await (dsrService as any).checkRegionRetention(userId, region);
      
      expect(result).toBe(true);
    });

    it('should handle region-specific retention rules', async () => {
      const userId = 'user-123';
      const region = 'EU';
      
      mockRedisClient.get.mockImplementation((key: string) => {
        if (key === `region_retention_rules:${region}`) {
          return Promise.resolve(JSON.stringify({ retentionDays: 2555, regulations: ['GDPR'] }));
        }
        if (key === `user_created_at:${userId}`) {
          return Promise.resolve(new Date(Date.now() - 1000000000).toISOString()); // ~11 days ago
        }
        return Promise.resolve(null);
      });
      
      const result = await (dsrService as any).checkRegionRetention(userId, region);
      
      // Should allow deletion since 11 days < 7 years
      expect(result).toBe(true);
    });

    it('should block deletion due to industry regulations', async () => {
      const userId = 'user-123';
      const region = 'US';
      const futureDate = new Date(Date.now() + 86400000); // 1 day in future
      
      mockRedisClient.get.mockImplementation((key: string) => {
        if (key === `user_industry_regulations:${userId}`) {
          return Promise.resolve(JSON.stringify([{ active: true, until: futureDate.toISOString() }]));
        }
        return Promise.resolve(null);
      });
      
      const result = await (dsrService as any).checkRegionRetention(userId, region);
      
      expect(result).toBe(false);
    });

    it('should block deletion due to contractual obligations', async () => {
      const userId = 'user-123';
      const region = 'US';
      const futureDate = new Date(Date.now() + 86400000); // 1 day in future
      
      mockRedisClient.get.mockImplementation((key: string) => {
        if (key === `user_contractual_obligations:${userId}`) {
          return Promise.resolve(JSON.stringify([{ active: true, until: futureDate.toISOString() }]));
        }
        return Promise.resolve(null);
      });
      
      const result = await (dsrService as any).checkRegionRetention(userId, region);
      
      expect(result).toBe(false);
    });
  });

  describe('getRegionDataRetentionRules', () => {
    it('should return default rules for unknown region', async () => {
      const region = 'UNKNOWN';
      
      mockRedisClient.get.mockResolvedValue(null);
      
      const result = await (dsrService as any).getRegionDataRetentionRules(region);
      
      expect(result).toEqual({ retentionDays: 1825, regulations: [] });
    });

    it('should return EU-specific rules', async () => {
      const region = 'EU';
      
      mockRedisClient.get.mockResolvedValue(null);
      
      const result = await (dsrService as any).getRegionDataRetentionRules(region);
      
      expect(result).toEqual({ retentionDays: 2555, regulations: ['GDPR'] });
    });

    it('should return custom rules from Redis', async () => {
      const region = 'CUSTOM';
      const customRules = { retentionDays: 365, regulations: ['LOCAL_LAW'] };
      
      mockRedisClient.get.mockResolvedValue(JSON.stringify(customRules));
      
      const result = await (dsrService as any).getRegionDataRetentionRules(region);
      
      expect(result).toEqual(customRules);
    });
  });

  describe('getUserCreatedAt', () => {
    it('should return user creation date from Redis', async () => {
      const userId = 'user-123';
      const createdAt = new Date('2023-01-01T00:00:00Z');
      
      mockRedisClient.get.mockResolvedValue(createdAt.toISOString());
      
      const result = await (dsrService as any).getUserCreatedAt(userId);
      
      expect(result).toEqual(createdAt);
    });

    it('should return null when user creation date not found', async () => {
      const userId = 'user-123';
      
      mockRedisClient.get.mockResolvedValue(null);
      
      const result = await (dsrService as any).getUserCreatedAt(userId);
      
      expect(result).toBeNull();
    });
  });
});