import { FrequencyCappingServiceImpl } from './FrequencyCappingServiceImpl';

// Mock Redis client
jest.mock('redis', () => ({
  createClient: jest.fn(() => ({
    connect: jest.fn().mockResolvedValue(undefined),
    get: jest.fn(),
    incr: jest.fn(),
    expire: jest.fn()
  }))
}));

describe('FrequencyCappingServiceImpl', () => {
  let frequencyCappingService: FrequencyCappingServiceImpl;
  let mockRedisClient: any;

  beforeEach(() => {
    // Reset mocks
    jest.clearAllMocks();
    
    // Create a new instance of FrequencyCappingServiceImpl
    frequencyCappingService = new FrequencyCappingServiceImpl();
    
    // Get the mock redis client
    mockRedisClient = (frequencyCappingService as any).redisClient;
  });

  describe('isFrequencyCapReached', () => {
    it('should return false when no frequency cap is set', async () => {
      const result = await frequencyCappingService.isFrequencyCapReached(
        'user-1',
        'campaign-1'
      );
      
      expect(result).toBe(false);
    });

    it('should return false when user has not reached frequency cap', async () => {
      mockRedisClient.get.mockResolvedValueOnce('5');
      
      const result = await frequencyCappingService.isFrequencyCapReached(
        'user-1',
        'campaign-1',
        10,
        'day'
      );
      
      expect(result).toBe(false);
      expect(mockRedisClient.get).toHaveBeenCalled();
    });

    it('should return true when user has reached frequency cap', async () => {
      mockRedisClient.get.mockResolvedValueOnce('10');
      
      const result = await frequencyCappingService.isFrequencyCapReached(
        'user-1',
        'campaign-1',
        10,
        'day'
      );
      
      expect(result).toBe(true);
      expect(mockRedisClient.get).toHaveBeenCalled();
    });

    it('should return true when user has exceeded frequency cap', async () => {
      mockRedisClient.get.mockResolvedValueOnce('15');
      
      const result = await frequencyCappingService.isFrequencyCapReached(
        'user-1',
        'campaign-1',
        10,
        'day'
      );
      
      expect(result).toBe(true);
      expect(mockRedisClient.get).toHaveBeenCalled();
    });
  });

  describe('recordImpression', () => {
    it('should increment impression count and set expiration', async () => {
      await frequencyCappingService.recordImpression('user-1', 'campaign-1');
      
      expect(mockRedisClient.incr).toHaveBeenCalledWith(
        expect.stringContaining('freq_cap:user-1:campaign-1:day:')
      );
      
      expect(mockRedisClient.expire).toHaveBeenCalledWith(
        expect.stringContaining('freq_cap:user-1:campaign-1:day:'),
        31 * 24 * 60 * 60
      );
    });
  });

  describe('getRedisKey', () => {
    it('should generate correct key for daily period', () => {
      // Use reflection to access private method
      const getRedisKey = (frequencyCappingService as any).getRedisKey.bind(frequencyCappingService);
      
      const key = getRedisKey('user-1', 'campaign-1', 'day');
      const today = new Date();
      const expectedDate = `${today.getFullYear()}${(today.getMonth() + 1).toString().padStart(2, '0')}${today.getDate().toString().padStart(2, '0')}`;
      
      expect(key).toBe(`freq_cap:user-1:campaign-1:day:${expectedDate}`);
    });
  });
});