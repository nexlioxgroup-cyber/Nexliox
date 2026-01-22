import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import { EventualConsistencyWorker } from '../../src/background-jobs/EventualConsistencyWorker';
import { IndexingService } from '../../src/application/services/IndexingService';
import { Client } from '@elastic/elasticsearch';

// Mock external dependencies
jest.mock('@elastic/elasticsearch');
jest.mock('../../src/application/services/IndexingService');

describe('EventualConsistencyWorker', () => {
  let eventualConsistencyWorker: EventualConsistencyWorker;
  let mockIndexingService: jest.Mocked<IndexingService>;
  let mockElasticsearch: jest.Mocked<Client>;

  beforeEach(() => {
    // Clear all mocks
    jest.clearAllMocks();

    // Create mock instances
    mockIndexingService = new IndexingService() as jest.Mocked<IndexingService>;
    mockElasticsearch = new Client({}) as jest.Mocked<Client>;

    // Mock the constructors to return our mocks
    (IndexingService as jest.Mock).mockImplementation(() => mockIndexingService);
    (Client as jest.Mock).mockImplementation(() => mockElasticsearch);

    // Create the eventual consistency worker
    eventualConsistencyWorker = new EventualConsistencyWorker();
  });

  it('should start the eventual consistency worker', async () => {
    // Act
    await eventualConsistencyWorker.start();

    // Assert
    expect(eventualConsistencyWorker.isWorkerRunning()).toBe(true);
  });

  it('should stop the eventual consistency worker', async () => {
    // Arrange
    await eventualConsistencyWorker.start();

    // Act
    await eventualConsistencyWorker.stop();

    // Assert
    expect(eventualConsistencyWorker.isWorkerRunning()).toBe(false);
  });

  it('should not start if already running', async () => {
    // Arrange
    await eventualConsistencyWorker.start();

    // Act
    await eventualConsistencyWorker.start();

    // Assert
    expect(eventualConsistencyWorker.isWorkerRunning()).toBe(true);
  });

  it('should not stop if not running', async () => {
    // Act
    await eventualConsistencyWorker.stop();

    // Assert
    expect(eventualConsistencyWorker.isWorkerRunning()).toBe(false);
  });

  it('should handle start errors gracefully', async () => {
    // Arrange
    // Mock console.error to prevent it from printing to stdout during test
    const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();

    // Act & Assert
    await expect(eventualConsistencyWorker.start()).resolves.not.toThrow();

    // Restore console.error
    consoleErrorSpy.mockRestore();
  });

  it('should handle stop errors gracefully', async () => {
    // Arrange
    await eventualConsistencyWorker.start();
    
    // Mock console.error to prevent it from printing to stdout during test
    const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();

    // Act & Assert
    await expect(eventualConsistencyWorker.stop()).resolves.not.toThrow();

    // Restore console.error
    consoleErrorSpy.mockRestore();
  });

  it('should perform consistency checks', async () => {
    // Arrange
    const consoleLogSpy = jest.spyOn(console, 'log').mockImplementation();
    
    // Mock the private methods
    const checkMissingContentSpy = jest.spyOn(eventualConsistencyWorker as any, 'checkForMissingContent')
      .mockResolvedValue(undefined);
    const checkStaleContentSpy = jest.spyOn(eventualConsistencyWorker as any, 'checkForStaleContent')
      .mockResolvedValue(undefined);
    const validateIndexIntegritySpy = jest.spyOn(eventualConsistencyWorker as any, 'validateIndexIntegrity')
      .mockResolvedValue(undefined);

    // Act
    await (eventualConsistencyWorker as any).performConsistencyChecks();

    // Assert
    expect(checkMissingContentSpy).toHaveBeenCalled();
    expect(checkStaleContentSpy).toHaveBeenCalled();
    expect(validateIndexIntegritySpy).toHaveBeenCalled();
    expect(consoleLogSpy).toHaveBeenCalledWith('Performing consistency checks...');
    expect(consoleLogSpy).toHaveBeenCalledWith('Consistency checks completed');

    // Restore console.log
    consoleLogSpy.mockRestore();
  });

  it('should check for missing content', async () => {
    // Arrange
    const consoleLogSpy = jest.spyOn(console, 'log').mockImplementation();

    // Act
    await (eventualConsistencyWorker as any).checkForMissingContent();

    // Assert
    expect(consoleLogSpy).toHaveBeenCalledWith('Checking for missing content...');
    expect(consoleLogSpy).toHaveBeenCalledWith('Missing content check completed');

    // Restore console.log
    consoleLogSpy.mockRestore();
  });

  it('should check for stale content', async () => {
    // Arrange
    const consoleLogSpy = jest.spyOn(console, 'log').mockImplementation();

    // Act
    await (eventualConsistencyWorker as any).checkForStaleContent();

    // Assert
    expect(consoleLogSpy).toHaveBeenCalledWith('Checking for stale content...');
    expect(consoleLogSpy).toHaveBeenCalledWith('Stale content check completed');

    // Restore console.log
    consoleLogSpy.mockRestore();
  });

  it('should validate index integrity', async () => {
    // Arrange
    const consoleLogSpy = jest.spyOn(console, 'log').mockImplementation();

    // Act
    await (eventualConsistencyWorker as any).validateIndexIntegrity();

    // Assert
    expect(consoleLogSpy).toHaveBeenCalledWith('Validating index integrity...');
    expect(consoleLogSpy).toHaveBeenCalledWith('Index integrity validation completed');

    // Restore console.log
    consoleLogSpy.mockRestore();
  });
});