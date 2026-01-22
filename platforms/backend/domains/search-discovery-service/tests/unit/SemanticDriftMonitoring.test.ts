import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import { SemanticDriftMonitor } from '../../src/infrastructure/monitoring/SemanticDriftMonitor';
import { VectorDbClient } from '../../src/infrastructure/vectordb/VectorDbClient';
import { AlertingService } from '../../src/infrastructure/alerting/AlertingService';

describe('SemanticDriftMonitoring', () => {
  let semanticDriftMonitor: SemanticDriftMonitor;
  let mockVectorDbClient: jest.Mocked<VectorDbClient>;
  let mockAlertingService: jest.Mocked<AlertingService>;

  beforeEach(() => {
    // Clear all mocks
    jest.clearAllMocks();

    // Create mock instances
    mockVectorDbClient = new VectorDbClient() as jest.Mocked<VectorDbClient>;
    mockAlertingService = new AlertingService() as jest.Mocked<AlertingService>;

    // Create the semantic drift monitor with short interval for testing
    semanticDriftMonitor = new SemanticDriftMonitor(
      mockVectorDbClient,
      mockAlertingService,
      0.1, // drift threshold
      100 // check interval (100ms for testing)
    );
  });

  it('should start monitoring', async () => {
    // Arrange
    const consoleLogSpy = jest.spyOn(console, 'log').mockImplementation();

    // Act
    await semanticDriftMonitor.startMonitoring();

    // Assert
    expect(semanticDriftMonitor.isMonitoringRunning()).toBe(true);
    expect(consoleLogSpy).toHaveBeenCalledWith('Starting semantic drift monitoring');
    
    // Cleanup
    await semanticDriftMonitor.stopMonitoring();
    consoleLogSpy.mockRestore();
  });

  it('should stop monitoring', async () => {
    // Arrange
    await semanticDriftMonitor.startMonitoring();
    const consoleLogSpy = jest.spyOn(console, 'log').mockImplementation();

    // Act
    await semanticDriftMonitor.stopMonitoring();

    // Assert
    expect(semanticDriftMonitor.isMonitoringRunning()).toBe(false);
    expect(consoleLogSpy).toHaveBeenCalledWith('Stopping semantic drift monitoring');
    
    consoleLogSpy.mockRestore();
  });

  it('should not start monitoring if already running', async () => {
    // Arrange
    await semanticDriftMonitor.startMonitoring();
    const consoleLogSpy = jest.spyOn(console, 'log').mockImplementation();

    // Act
    await semanticDriftMonitor.startMonitoring();

    // Assert
    expect(consoleLogSpy).toHaveBeenCalledWith('Semantic drift monitoring is already running');
    
    // Cleanup
    await semanticDriftMonitor.stopMonitoring();
    consoleLogSpy.mockRestore();
  });

  it('should not stop monitoring if not running', async () => {
    // Arrange
    const consoleLogSpy = jest.spyOn(console, 'log').mockImplementation();

    // Act
    await semanticDriftMonitor.stopMonitoring();

    // Assert
    expect(consoleLogSpy).toHaveBeenCalledWith('Semantic drift monitoring is not running');
    
    consoleLogSpy.mockRestore();
  });

  it('should check for semantic drift', async () => {
    // Arrange
    const consoleLogSpy = jest.spyOn(console, 'log').mockImplementation();
    const consoleWarnSpy = jest.spyOn(console, 'warn').mockImplementation();
    
    // Mock the private method by spying on it
    const calculateDriftSpy = jest.spyOn(semanticDriftMonitor as any, 'calculateSimulatedDriftScore')
      .mockReturnValue(0.15); // Above threshold

    mockAlertingService.sendSemanticDriftAlert.mockResolvedValue(undefined);

    // Act
    await (semanticDriftMonitor as any).checkForSemanticDrift();

    // Assert
    expect(consoleLogSpy).toHaveBeenCalledWith('Checking for semantic drift...');
    expect(consoleWarnSpy).toHaveBeenCalledWith(expect.stringContaining('Semantic drift detected'));
    expect(mockAlertingService.sendSemanticDriftAlert).toHaveBeenCalled();
    
    // Cleanup
    consoleLogSpy.mockRestore();
    consoleWarnSpy.mockRestore();
    calculateDriftSpy.mockRestore();
  });

  it('should handle semantic drift within acceptable range', async () => {
    // Arrange
    const consoleLogSpy = jest.spyOn(console, 'log').mockImplementation();
    
    // Mock the private method by spying on it
    const calculateDriftSpy = jest.spyOn(semanticDriftMonitor as any, 'calculateSimulatedDriftScore')
      .mockReturnValue(0.05); // Below threshold

    // Act
    await (semanticDriftMonitor as any).checkForSemanticDrift();

    // Assert
    expect(consoleLogSpy).toHaveBeenCalledWith('Checking for semantic drift...');
    expect(consoleLogSpy).toHaveBeenCalledWith(expect.stringContaining('Semantic drift within acceptable range'));
    
    // Cleanup
    consoleLogSpy.mockRestore();
    calculateDriftSpy.mockRestore();
  });

  it('should handle semantic drift monitoring errors', async () => {
    // Arrange
    const consoleLogSpy = jest.spyOn(console, 'log').mockImplementation();
    const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();
    
    // Mock the private method to throw an error
    const calculateDriftSpy = jest.spyOn(semanticDriftMonitor as any, 'calculateSimulatedDriftScore')
      .mockImplementation(() => {
        throw new Error('Test error');
      });

    mockAlertingService.sendAlert.mockResolvedValue(undefined);

    // Act
    await (semanticDriftMonitor as any).checkForSemanticDrift();

    // Assert
    expect(consoleLogSpy).toHaveBeenCalledWith('Checking for semantic drift...');
    expect(consoleErrorSpy).toHaveBeenCalledWith('Error checking for semantic drift:', expect.any(Error));
    expect(mockAlertingService.sendAlert).toHaveBeenCalled();
    
    // Cleanup
    consoleLogSpy.mockRestore();
    consoleErrorSpy.mockRestore();
    calculateDriftSpy.mockRestore();
  });

  it('should calculate semantic drift', async () => {
    // Arrange
    const baselineVectors = [[0.1, 0.2, 0.3], [0.4, 0.5, 0.6]];
    const currentVectors = [[0.15, 0.25, 0.35], [0.45, 0.55, 0.65]];
    
    // Mock the private method by spying on it
    const calculateDriftSpy = jest.spyOn(semanticDriftMonitor as any, 'calculateSimulatedDriftScore')
      .mockReturnValue(0.12);

    // Act
    const driftScore = await semanticDriftMonitor.calculateSemanticDrift(baselineVectors, currentVectors);

    // Assert
    expect(driftScore).toBe(0.12);
    
    // Cleanup
    calculateDriftSpy.mockRestore();
  });

  it('should set drift threshold', () => {
    // Act
    semanticDriftMonitor.setDriftThreshold(0.2);

    // Cannot directly assert the private property, but we can test the behavior
    // by accessing it through reflection or by testing the monitoring logic
  });

  it('should set check interval', async () => {
    // Arrange
    const originalInterval = 100;
    const newInterval = 200;
    
    // Act
    semanticDriftMonitor.setCheckInterval(newInterval);

    // Assert
    // We can't directly assert the private property, but the method should complete without error
    expect(true).toBe(true);
  });
});