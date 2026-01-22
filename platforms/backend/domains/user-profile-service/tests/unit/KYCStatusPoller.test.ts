import { KYCStatusPoller } from '../../src/background-jobs/KYCStatusPoller';
import { ProfileService } from '../../src/application/services/ProfileService';
import { KYCRequest } from '../../src/domain/models/Profile';
import { KYCLevel } from '../../src/domain/models/KYCRequest';

// Mock implementations
const mockProfileService = {
  getPendingKYCRequests: jest.fn(),
  updateKYCStatus: jest.fn(),
} as unknown as ProfileService;

describe('KYCStatusPoller', () => {
  let kycStatusPoller: KYCStatusPoller;
  let consoleLogSpy: jest.SpyInstance;
  let consoleDebugSpy: jest.SpyInstance;
  let consoleErrorSpy: jest.SpyInstance;

  beforeEach(() => {
    kycStatusPoller = new KYCStatusPoller(mockProfileService);
    
    // Spy on console methods to verify logging
    consoleLogSpy = jest.spyOn(console, 'log').mockImplementation();
    consoleDebugSpy = jest.spyOn(console, 'debug').mockImplementation();
    consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();
  });

  afterEach(() => {
    // Clear mocks and stop any running intervals
    jest.clearAllMocks();
    kycStatusPoller.stop();
  });

  describe('constructor', () => {
    it('should create an instance with profile service', () => {
      expect(kycStatusPoller).toBeDefined();
    });
  });

  describe('start', () => {
    it('should start the polling interval', () => {
      const setIntervalSpy = jest.spyOn(global, 'setInterval');
      
      kycStatusPoller.start(1000);
      
      expect(setIntervalSpy).toHaveBeenCalledWith(expect.any(Function), 1000);
      expect(consoleLogSpy).toHaveBeenCalledWith('Starting KYC Status Poller with interval 1000ms');
    });

    it('should warn if already started', () => {
      kycStatusPoller.start(1000);
      // Clear previous calls to isolate this test
      (consoleLogSpy as jest.Mock).mockClear();
      const consoleWarnSpy = jest.spyOn(console, 'warn').mockImplementation();
      kycStatusPoller.start(1000);
      
      expect(consoleWarnSpy).toHaveBeenCalledWith('KYC Status Poller is already running');
    });
  });

  describe('stop', () => {
    it('should stop the polling interval', () => {
      const clearIntervalSpy = jest.spyOn(global, 'clearInterval');
      
      kycStatusPoller.start(1000);
      kycStatusPoller.stop();
      
      expect(clearIntervalSpy).toHaveBeenCalled();
      expect(consoleLogSpy).toHaveBeenCalledWith('KYC Status Poller stopped');
    });

    it('should do nothing if not started', () => {
      const clearIntervalSpy = jest.spyOn(global, 'clearInterval');
      
      kycStatusPoller.stop();
      
      expect(clearIntervalSpy).not.toHaveBeenCalled();
    });
  });

  describe('pollKYCStatuses', () => {
    it('should poll KYC statuses successfully', async () => {
      const mockPendingRequests: KYCRequest[] = [
        {
          id: 'request1',
          userId: 'user1',
          providerId: 'jumio',
          kycLevel: KYCLevel.LEVEL_1,
          status: 'pending',
          resultMeta: {},
          createdAt: new Date(),
          updatedAt: new Date()
        },
        {
          id: 'request2',
          userId: 'user2',
          providerId: 'trulioo',
          kycLevel: KYCLevel.LEVEL_2,
          status: 'pending',
          resultMeta: {},
          createdAt: new Date(),
          updatedAt: new Date()
        }
      ];
      
      (mockProfileService.getPendingKYCRequests as jest.Mock).mockResolvedValue(mockPendingRequests);
      (mockProfileService.updateKYCStatus as jest.Mock).mockResolvedValue({});
      
      // Call the private method through reflection
      const pollKYCStatusesMethod = (kycStatusPoller as any).pollKYCStatuses;
      await pollKYCStatusesMethod.call(kycStatusPoller);
      
      expect(mockProfileService.getPendingKYCRequests).toHaveBeenCalled();
      expect(mockProfileService.updateKYCStatus).toHaveBeenCalledTimes(2);
      expect(consoleLogSpy).toHaveBeenCalledWith('Found 2 pending KYC requests to process');
    });

    it('should handle errors during polling', async () => {
      (mockProfileService.getPendingKYCRequests as jest.Mock).mockRejectedValue(new Error('Service error'));
      
      // Call the private method through reflection
      const pollKYCStatusesMethod = (kycStatusPoller as any).pollKYCStatuses;
      
      await expect(pollKYCStatusesMethod.call(kycStatusPoller)).rejects.toThrow('Service error');
      expect(consoleErrorSpy).toHaveBeenCalledWith('Error polling KYC statuses', expect.any(Error));
    });

    it('should continue processing other requests if one fails', async () => {
      const mockPendingRequests: KYCRequest[] = [
        {
          id: 'request1',
          userId: 'user1',
          providerId: 'jumio',
          kycLevel: KYCLevel.LEVEL_1,
          status: 'pending',
          resultMeta: {},
          createdAt: new Date(),
          updatedAt: new Date()
        },
        {
          id: 'request2',
          userId: 'user2',
          providerId: 'trulioo',
          kycLevel: KYCLevel.LEVEL_2,
          status: 'pending',
          resultMeta: {},
          createdAt: new Date(),
          updatedAt: new Date()
        }
      ];
      
      (mockProfileService.getPendingKYCRequests as jest.Mock).mockResolvedValue(mockPendingRequests);
      (mockProfileService.updateKYCStatus as jest.Mock)
        .mockResolvedValueOnce({})
        .mockRejectedValueOnce(new Error('Update failed'));
      
      // Call the private method through reflection
      const pollKYCStatusesMethod = (kycStatusPoller as any).pollKYCStatuses;
      await pollKYCStatusesMethod.call(kycStatusPoller);
      
      expect(mockProfileService.getPendingKYCRequests).toHaveBeenCalled();
      expect(mockProfileService.updateKYCStatus).toHaveBeenCalledTimes(2);
      expect(consoleLogSpy).toHaveBeenCalledWith('KYC status polling completed. Processed 1 requests');
      expect(consoleErrorSpy).toHaveBeenCalledWith('Error processing KYC request request2', expect.any(Error));
    });
  });

  describe('simulateKYCProviderCheck', () => {
    it('should simulate KYC provider check and return a response', async () => {
      const mockRequest: KYCRequest = {
        id: 'request1',
        userId: 'user1',
        providerId: 'jumio',
        kycLevel: KYCLevel.LEVEL_1,
        status: 'pending',
        resultMeta: {},
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      // Call the private method through reflection
      const simulateKYCProviderCheckMethod = (kycStatusPoller as any).simulateKYCProviderCheck;
      const result = await simulateKYCProviderCheckMethod.call(kycStatusPoller, mockRequest);
      
      expect(result).toHaveProperty('status');
      expect(result).toHaveProperty('resultMeta');
      expect(result.resultMeta).toHaveProperty('providerId', 'jumio');
      expect(result.resultMeta).toHaveProperty('processedAt');
    });
  });
});