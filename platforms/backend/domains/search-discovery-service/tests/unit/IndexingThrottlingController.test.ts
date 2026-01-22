import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import { IndexingThrottlingController } from '../../src/presentation/controllers/IndexingThrottlingController';
import { IndexingThrottler } from '../../src/infrastructure/throttling/IndexingThrottler';

// Mock the IndexingThrottler
jest.mock('../../src/infrastructure/throttling/IndexingThrottler');

describe('IndexingThrottlingController', () => {
  let indexingThrottlingController: IndexingThrottlingController;
  let mockIndexingThrottler: any;
  let mockServer: any;

  beforeEach(() => {
    // Create mock instances using object literal instead of class instantiation
    mockIndexingThrottler = {
      getThrottlingStatus: jest.fn(),
      setPeakHours: jest.fn(),
      setAdaptiveThrottling: jest.fn(),
      setBurstProtection: jest.fn(),
      setBurstThreshold: jest.fn(),
      setBurstDelay: jest.fn(),
      setCooldownPeriod: jest.fn()
    };
    
    // Mock the methods
    mockIndexingThrottler.getThrottlingStatus.mockReturnValue({
      isPeakTime: true,
      baseDelay: 0,
      peakDelay: 1000,
      currentDelay: 1000,
      requestCount: 5,
      errorCount: 1,
      errorRate: 0.2,
      isTrafficBurst: false
    });
    
    indexingThrottlingController = new IndexingThrottlingController(mockIndexingThrottler);
    
    // Create mock server
    mockServer = {
      get: jest.fn(),
      post: jest.fn()
    };
  });

  it('should create instance without errors', () => {
    expect(indexingThrottlingController).toBeDefined();
  });

  it('should register routes', async () => {
    await indexingThrottlingController.registerRoutes(mockServer);
    
    // Check that all routes are registered
    expect(mockServer.get).toHaveBeenCalledWith('/monitoring/indexing-throttling', expect.any(Object), expect.any(Function));
    expect(mockServer.post).toHaveBeenCalledWith('/monitoring/indexing-throttling/configure', expect.any(Object), expect.any(Function));
    
    // Check that we have 1 GET and 1 POST route
    expect(mockServer.get).toHaveBeenCalledTimes(1);
    expect(mockServer.post).toHaveBeenCalledTimes(1);
  });

  it('should get indexing throttling status', async () => {
    await indexingThrottlingController.registerRoutes(mockServer);
    
    // Get the handler for the GET route
    const getRouteCall = mockServer.get.mock.calls.find((call: any) => call[0] === '/monitoring/indexing-throttling');
    expect(getRouteCall).toBeDefined();
    
    const handler = getRouteCall[2];
    const mockReply = {
      send: jest.fn()
    };
    
    await handler({}, mockReply);
    
    expect(mockIndexingThrottler.getThrottlingStatus).toHaveBeenCalled();
    expect(mockReply.send).toHaveBeenCalledWith({
      isPeakTime: true,
      baseDelay: 0,
      peakDelay: 1000,
      currentDelay: 1000,
      requestCount: 5,
      errorCount: 1,
      errorRate: 0.2,
      isTrafficBurst: false
    });
  });

  it('should configure indexing throttling', async () => {
    await indexingThrottlingController.registerRoutes(mockServer);
    
    // Get the handler for the configure route
    const configureRouteCall = mockServer.post.mock.calls.find((call: any) => call[0] === '/monitoring/indexing-throttling/configure');
    expect(configureRouteCall).toBeDefined();
    
    const handler = configureRouteCall[2];
    const mockReply = {
      send: jest.fn()
    };
    
    const requestBody = {
      peakHours: [8, 9, 10, 18, 19, 20],
      adaptiveThrottlingEnabled: true,
      burstProtectionEnabled: true,
      burstThreshold: 20,
      burstDelay: 3000,
      burstCooldown: 10000
    };
    
    await handler({ body: requestBody }, mockReply);
    
    expect(mockIndexingThrottler.setPeakHours).toHaveBeenCalledWith([8, 9, 10, 18, 19, 20]);
    expect(mockIndexingThrottler.setAdaptiveThrottling).toHaveBeenCalledWith(true);
    expect(mockIndexingThrottler.setBurstProtection).toHaveBeenCalledWith(true);
    expect(mockIndexingThrottler.setBurstThreshold).toHaveBeenCalledWith(20);
    expect(mockIndexingThrottler.setBurstDelay).toHaveBeenCalledWith(3000);
    expect(mockIndexingThrottler.setCooldownPeriod).toHaveBeenCalledWith(10000);
    expect(mockReply.send).toHaveBeenCalledWith({ message: 'Indexing throttling configuration updated successfully' });
  });

  it('should handle errors gracefully when getting status', async () => {
    // Mock an error in getThrottlingStatus
    mockIndexingThrottler.getThrottlingStatus.mockImplementation(() => {
      throw new Error('Test error');
    });
    
    await indexingThrottlingController.registerRoutes(mockServer);
    
    // Get the handler for the GET route
    const getRouteCall = mockServer.get.mock.calls.find((call: any) => call[0] === '/monitoring/indexing-throttling');
    expect(getRouteCall).toBeDefined();
    
    const handler = getRouteCall[2];
    const mockReply = {
      status: jest.fn().mockReturnThis(),
      send: jest.fn()
    };
    
    await handler({}, mockReply);
    
    expect(mockReply.status).toHaveBeenCalledWith(500);
    expect(mockReply.send).toHaveBeenCalledWith({ error: 'Internal server error' });
  });

  it('should handle errors gracefully when configuring', async () => {
    // Mock an error in setPeakHours
    mockIndexingThrottler.setPeakHours.mockImplementation(() => {
      throw new Error('Test error');
    });
    
    await indexingThrottlingController.registerRoutes(mockServer);
    
    // Get the handler for the configure route
    const configureRouteCall = mockServer.post.mock.calls.find((call: any) => call[0] === '/monitoring/indexing-throttling/configure');
    expect(configureRouteCall).toBeDefined();
    
    const handler = configureRouteCall[2];
    const mockReply = {
      status: jest.fn().mockReturnThis(),
      send: jest.fn()
    };
    
    const requestBody = {
      peakHours: [8, 9, 10]
    };
    
    await handler({ body: requestBody }, mockReply);
    
    expect(mockReply.status).toHaveBeenCalledWith(500);
    expect(mockReply.send).toHaveBeenCalledWith({ error: 'Internal server error' });
  });
});