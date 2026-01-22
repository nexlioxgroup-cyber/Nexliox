import { bootstrap } from '../../src/bootstrap/server';

// Mock the bootstrap function
jest.mock('../../src/bootstrap/server');

describe('Main Entry Point', () => {
  const originalExit = process.exit;
  const originalLog = console.log;
  const originalError = console.error;

  beforeEach(() => {
    // Mock process.exit
    process.exit = jest.fn() as any;
    console.log = jest.fn();
    console.error = jest.fn();
    
    // Mock environment variables
    process.env.NEXLIOX_EVENTS_SCHEDULING_PORT = '3000';
    process.env.NEXLIOX_EVENTS_SCHEDULING_HOST = 'localhost';
  });

  afterEach(() => {
    // Restore original functions
    process.exit = originalExit;
    console.log = originalLog;
    console.error = originalError;
    
    // Clear environment variables
    delete process.env.NEXLIOX_EVENTS_SCHEDULING_PORT;
    delete process.env.NEXLIOX_EVENTS_SCHEDULING_HOST;
    
    jest.clearAllMocks();
  });

  it('should start the server successfully', async () => {
    // Mock the fastify app instance
    const mockApp = {
      listen: jest.fn().mockResolvedValue(undefined)
    };

    (bootstrap as jest.Mock).mockResolvedValue(mockApp);

    // Import main to execute it
    await import('../../src/main');

    // Wait for the event loop to process async operations
    await new Promise(resolve => setImmediate(resolve));

    expect(bootstrap).toHaveBeenCalled();
    expect(mockApp.listen).toHaveBeenCalledWith({
      port: 3000,
      host: 'localhost'
    });
    expect(console.log).toHaveBeenCalledWith('Events & Scheduling service listening on port 3000');
    expect(process.exit).not.toHaveBeenCalled();
  });

  it('should handle server startup errors', async () => {
    const error = new Error('Startup failed');
    (bootstrap as jest.Mock).mockRejectedValue(error);

    // Import main to execute it
    await import('../../src/main');

    // Wait for the event loop to process async operations
    await new Promise(resolve => setImmediate(resolve));

    expect(bootstrap).toHaveBeenCalled();
    expect(console.error).toHaveBeenCalledWith('Failed to start Events & Scheduling service:', error);
    expect(process.exit).toHaveBeenCalledWith(1);
  });
});