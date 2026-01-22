import { DSRProcessor } from '../../src/background-jobs/DSRProcessor';
import { Pool } from 'pg';
import { RedisClient } from '../../src/infrastructure/redis-client';

// Mock PostgreSQL pool
const mockPool = {
  query: jest.fn(),
  connect: jest.fn(),
  end: jest.fn()
} as unknown as Pool;

// Mock Redis client
const mockRedisClient = {
  connect: jest.fn(),
  disconnect: jest.fn(),
  get: jest.fn(),
  set: jest.fn(),
  del: jest.fn(),
  exists: jest.fn()
} as unknown as RedisClient;

describe('DSRProcessor - Comprehensive Tests', () => {
  let dsrProcessor: DSRProcessor;

  beforeEach(() => {
    dsrProcessor = new DSRProcessor(mockPool, mockRedisClient);
    
    // Clear all mocks
    jest.clearAllMocks();
  });

  describe('start', () => {
    it('should start the DSR processor', async () => {
      const consoleLogSpy = jest.spyOn(console, 'log').mockImplementation();
      
      await dsrProcessor.start();
      
      expect(consoleLogSpy).toHaveBeenCalledWith('DSR Processor started');
      
      consoleLogSpy.mockRestore();
    });

    it('should not start if already running', async () => {
      const consoleLogSpy = jest.spyOn(console, 'log').mockImplementation();
      
      // Start once
      await dsrProcessor.start();
      
      // Try to start again
      await dsrProcessor.start();
      
      expect(consoleLogSpy).toHaveBeenCalledWith('DSR Processor is already running');
      
      consoleLogSpy.mockRestore();
    });
  });

  describe('stop', () => {
    it('should stop the DSR processor', async () => {
      const consoleLogSpy = jest.spyOn(console, 'log').mockImplementation();
      
      await dsrProcessor.stop();
      
      expect(consoleLogSpy).toHaveBeenCalledWith('DSR Processor stopped');
      
      consoleLogSpy.mockRestore();
    });
  });

  describe('processPendingRequests', () => {
    it('should process pending DSR requests', async () => {
      const mockRows = [
        { id: 'request-1', type: 'export' },
        { id: 'request-2', type: 'delete' },
        { id: 'request-3', type: 'correct' }
      ];
      
      mockPool.query = jest.fn().mockResolvedValue({ rows: mockRows });
      
      const consoleLogSpy = jest.spyOn(console, 'log').mockImplementation();
      
      // Call the private method through reflection
      const processPendingRequests = (dsrProcessor as any).processPendingRequests.bind(dsrProcessor);
      await processPendingRequests();
      
      expect(consoleLogSpy).toHaveBeenCalledWith('Processing pending DSR requests...');
      expect(mockPool.query).toHaveBeenCalled();
      
      consoleLogSpy.mockRestore();
    });

    it('should handle errors when processing pending requests', async () => {
      mockPool.query = jest.fn().mockRejectedValue(new Error('Database error'));
      
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();
      const consoleLogSpy = jest.spyOn(console, 'log').mockImplementation();
      
      // Call the private method through reflection
      const processPendingRequests = (dsrProcessor as any).processPendingRequests.bind(dsrProcessor);
      await processPendingRequests();
      
      expect(consoleErrorSpy).toHaveBeenCalledWith('Error processing DSR requests:', expect.any(Error));
      
      consoleErrorSpy.mockRestore();
      consoleLogSpy.mockRestore();
    });
  });

  describe('processAutoExports', () => {
    it('should process auto-export schedules', async () => {
      const consoleLogSpy = jest.spyOn(console, 'log').mockImplementation();
      
      // Call the private method through reflection
      const processAutoExports = (dsrProcessor as any).processAutoExports.bind(dsrProcessor);
      await processAutoExports();
      
      expect(consoleLogSpy).toHaveBeenCalledWith('Processing auto-export schedules...');
      expect(consoleLogSpy).toHaveBeenCalledWith('Auto-export check completed');
      
      consoleLogSpy.mockRestore();
    });

    it('should handle errors when processing auto-exports', async () => {
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();
      
      // Mock an error in the process
      const consoleLogSpy = jest.spyOn(console, 'log').mockImplementation(() => {
        throw new Error('Test error');
      });
      
      // Call the private method through reflection
      const processAutoExports = (dsrProcessor as any).processAutoExports.bind(dsrProcessor);
      await processAutoExports();
      
      expect(consoleErrorSpy).toHaveBeenCalledWith('Error processing auto-export schedules:', expect.any(Error));
      
      consoleErrorSpy.mockRestore();
      consoleLogSpy.mockRestore();
    });
  });

  describe('processRequest', () => {
    it('should process a specific DSR request', async () => {
      const requestId = 'request-123';
      
      const consoleLogSpy = jest.spyOn(console, 'log').mockImplementation();
      
      await dsrProcessor.processRequest(requestId);
      
      expect(consoleLogSpy).toHaveBeenCalledWith(`Processing DSR request: ${requestId}`);
      
      consoleLogSpy.mockRestore();
    });

    it('should handle errors when processing a specific request', async () => {
      const requestId = 'request-123';
      
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();
      const consoleLogSpy = jest.spyOn(console, 'log').mockImplementation(() => {
        throw new Error('Test error');
      });
      
      await expect(dsrProcessor.processRequest(requestId)).rejects.toThrow('Test error');
      
      expect(consoleErrorSpy).toHaveBeenCalledWith(`Error processing DSR request ${requestId}:`, expect.any(Error));
      
      consoleErrorSpy.mockRestore();
      consoleLogSpy.mockRestore();
    });
  });
});