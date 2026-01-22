import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import { SemanticDriftController } from '../../src/presentation/controllers/SemanticDriftController';
import { SemanticDriftMonitor } from '../../src/infrastructure/monitoring/SemanticDriftMonitor';

// Mock the SemanticDriftMonitor
jest.mock('../../src/infrastructure/monitoring/SemanticDriftMonitor');

describe('SemanticDriftController', () => {
  let semanticDriftController: SemanticDriftController;
  let mockSemanticDriftMonitor: jest.Mocked<SemanticDriftMonitor>;
  let mockServer: any;

  beforeEach(() => {
    // Create mock instances using object literal instead of class instantiation
    mockSemanticDriftMonitor = {
      isMonitoringRunning: jest.fn().mockReturnValue(true),
      setDriftThreshold: jest.fn(),
      setCheckInterval: jest.fn(),
      startMonitoring: jest.fn(),
      stopMonitoring: jest.fn(),
      // @ts-ignore - accessing private properties for testing
      driftThreshold: 0.1,
      // @ts-ignore - accessing private properties for testing
      checkInterval: 3600000
    } as unknown as jest.Mocked<SemanticDriftMonitor>;
    
    semanticDriftController = new SemanticDriftController(mockSemanticDriftMonitor);
    
    // Create mock server
    mockServer = {
      get: jest.fn(),
      post: jest.fn()
    };
  });

  it('should create instance without errors', () => {
    expect(semanticDriftController).toBeDefined();
  });

  it('should register routes', async () => {
    await semanticDriftController.registerRoutes(mockServer);
    
    // Check that all routes are registered
    expect(mockServer.get).toHaveBeenCalledWith('/monitoring/semantic-drift', expect.any(Object), expect.any(Function));
    expect(mockServer.post).toHaveBeenCalledWith('/monitoring/semantic-drift/start', expect.any(Object), expect.any(Function));
    expect(mockServer.post).toHaveBeenCalledWith('/monitoring/semantic-drift/stop', expect.any(Object), expect.any(Function));
    expect(mockServer.post).toHaveBeenCalledWith('/monitoring/semantic-drift/configure', expect.any(Object), expect.any(Function));
    
    // Check that we have 4 route registrations (1 GET + 3 POST)
    expect(mockServer.get).toHaveBeenCalledTimes(1);
    expect(mockServer.post).toHaveBeenCalledTimes(3);
  });

  it('should get semantic drift monitoring status', async () => {
    await semanticDriftController.registerRoutes(mockServer);
    
    // Get the handler for the GET route
    const getRouteCall = mockServer.get.mock.calls.find((call: any[]) => call[0] === '/monitoring/semantic-drift');
    expect(getRouteCall).toBeDefined();
    
    const handler = getRouteCall[2];
    const mockReply = {
      send: jest.fn()
    };
    
    await handler({}, mockReply);
    
    expect(mockReply.send).toHaveBeenCalledWith({
      isMonitoring: true,
      driftThreshold: 0.1,
      checkInterval: 3600000,
      lastCheckTime: expect.any(String),
      lastDriftScore: 0
    });
  });

  it('should start semantic drift monitoring', async () => {
    await semanticDriftController.registerRoutes(mockServer);
    
    // Get the handler for the start route
    const startRouteCall = mockServer.post.mock.calls.find((call: any[]) => call[0] === '/monitoring/semantic-drift/start');
    expect(startRouteCall).toBeDefined();
    
    const handler = startRouteCall[2];
    const mockReply = {
      send: jest.fn()
    };
    
    await handler({}, mockReply);
    
    expect(mockReply.send).toHaveBeenCalledWith({
      message: 'Semantic drift monitoring started successfully',
      status: 'started'
    });
  });

  it('should stop semantic drift monitoring', async () => {
    await semanticDriftController.registerRoutes(mockServer);
    
    // Get the handler for the stop route
    const stopRouteCall = mockServer.post.mock.calls.find((call: any[]) => call[0] === '/monitoring/semantic-drift/stop');
    expect(stopRouteCall).toBeDefined();
    
    const handler = stopRouteCall[2];
    const mockReply = {
      send: jest.fn()
    };
    
    await handler({}, mockReply);
    
    expect(mockSemanticDriftMonitor.stopMonitoring).toHaveBeenCalled();
    expect(mockReply.send).toHaveBeenCalledWith({
      message: 'Semantic drift monitoring stopped successfully',
      status: 'stopped'
    });
  });

  it('should configure semantic drift monitoring', async () => {
    await semanticDriftController.registerRoutes(mockServer);
    
    // Get the handler for the configure route
    const configureRouteCall = mockServer.post.mock.calls.find((call: any[]) => call[0] === '/monitoring/semantic-drift/configure');
    expect(configureRouteCall).toBeDefined();
    
    const handler = configureRouteCall[2];
    const mockReply = {
      send: jest.fn()
    };
    
    const requestBody = {
      driftThreshold: 0.15,
      checkInterval: 7200000
    };
    
    await handler({ body: requestBody }, mockReply);
    
    expect(mockSemanticDriftMonitor.setDriftThreshold).toHaveBeenCalledWith(0.15);
    expect(mockSemanticDriftMonitor.setCheckInterval).toHaveBeenCalledWith(7200000);
    expect(mockReply.send).toHaveBeenCalledWith({
      message: 'Semantic drift monitoring configuration updated successfully',
      driftThreshold: 0.1,
      checkInterval: 3600000
    });
  });

  it('should handle errors gracefully', async () => {
    // Mock an error in stopMonitoring
    mockSemanticDriftMonitor.stopMonitoring.mockImplementationOnce(() => {
      return Promise.reject(new Error('Test error'));
    });
    
    await semanticDriftController.registerRoutes(mockServer);
    
    // Get the handler for the stop route
    const stopRouteCall = mockServer.post.mock.calls.find((call: any[]) => call[0] === '/monitoring/semantic-drift/stop');
    expect(stopRouteCall).toBeDefined();
    
    const handler = stopRouteCall[2];
    const mockReply = {
      status: jest.fn().mockReturnThis(),
      send: jest.fn()
    };
    
    await handler({}, mockReply);
    
    expect(mockReply.status).toHaveBeenCalledWith(500);
    expect(mockReply.send).toHaveBeenCalledWith({ error: 'Internal server error' });
  });
});