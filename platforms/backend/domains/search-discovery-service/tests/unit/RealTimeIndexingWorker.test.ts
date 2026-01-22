import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import { RealTimeIndexingWorker } from '../../src/background-jobs/RealTimeIndexingWorker';
import { IndexEventConsumer } from '../../src/infrastructure/messaging/IndexEventConsumer';
import { IndexingService } from '../../src/application/services/IndexingService';

// Mock the dependencies
jest.mock('../../src/infrastructure/messaging/IndexEventConsumer');
jest.mock('../../src/application/services/IndexingService');

describe('RealTimeIndexingWorker', () => {
  let realTimeIndexingWorker: RealTimeIndexingWorker;
  let mockIndexEventConsumer: jest.Mocked<IndexEventConsumer>;
  let mockIndexingService: jest.Mocked<IndexingService>;

  beforeEach(() => {
    // Create mock instances
    mockIndexingService = new IndexingService() as jest.Mocked<IndexingService>;
    mockIndexEventConsumer = new IndexEventConsumer(mockIndexingService) as jest.Mocked<IndexEventConsumer>;
    
    // Mock the IndexEventConsumer methods
    mockIndexEventConsumer.startProcessing = jest.fn().mockResolvedValue(undefined);
    mockIndexEventConsumer.disconnect = jest.fn().mockResolvedValue(undefined);
    
    // Mock the IndexEventConsumer constructor to return our mock
    (IndexEventConsumer as jest.Mock).mockImplementation(() => mockIndexEventConsumer);
    
    realTimeIndexingWorker = new RealTimeIndexingWorker();
  });

  it('should start the real-time indexing worker', async () => {
    // Act
    await realTimeIndexingWorker.start();

    // Assert
    expect(mockIndexEventConsumer.startProcessing).toHaveBeenCalled();
    expect(realTimeIndexingWorker.isWorkerRunning()).toBe(true);
  });

  it('should stop the real-time indexing worker', async () => {
    // Arrange
    await realTimeIndexingWorker.start();

    // Act
    await realTimeIndexingWorker.stop();

    // Assert
    expect(mockIndexEventConsumer.disconnect).toHaveBeenCalled();
    expect(realTimeIndexingWorker.isWorkerRunning()).toBe(false);
  });

  it('should not start if already running', async () => {
    // Arrange
    await realTimeIndexingWorker.start();
    
    // Clear previous mock calls
    mockIndexEventConsumer.startProcessing.mockClear();

    // Act
    await realTimeIndexingWorker.start();

    // Assert
    expect(mockIndexEventConsumer.startProcessing).not.toHaveBeenCalled();
  });

  it('should not stop if not running', async () => {
    // Act
    await realTimeIndexingWorker.stop();

    // Assert
    expect(mockIndexEventConsumer.disconnect).not.toHaveBeenCalled();
  });

  it('should handle start errors gracefully', async () => {
    // Arrange
    mockIndexEventConsumer.startProcessing.mockRejectedValue(new Error('Connection failed'));

    // Act & Assert
    await expect(realTimeIndexingWorker.start()).rejects.toThrow('Connection failed');
    expect(realTimeIndexingWorker.isWorkerRunning()).toBe(false);
  });

  it('should handle stop errors gracefully', async () => {
    // Arrange
    await realTimeIndexingWorker.start();
    mockIndexEventConsumer.disconnect.mockRejectedValue(new Error('Disconnection failed'));

    // Act & Assert
    await expect(realTimeIndexingWorker.stop()).rejects.toThrow('Disconnection failed');
    expect(realTimeIndexingWorker.isWorkerRunning()).toBe(true);
  });
});