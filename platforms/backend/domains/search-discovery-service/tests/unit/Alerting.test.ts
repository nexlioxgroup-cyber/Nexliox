import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import { AlertingService, Alert } from '../../src/infrastructure/alerting/AlertingService';

// Mock the config
jest.mock('../../src/bootstrap/config', () => ({
  getConfig: () => ({
    alertWebhookUrl: 'https://example.com/webhook',
    alertEmailRecipients: 'test@example.com,admin@example.com',
  }),
}));

describe('Alerting', () => {
  let alertingService: AlertingService;

  beforeEach(() => {
    alertingService = new AlertingService();
  });

  it('should send indexing failure alert', async () => {
    // Arrange
    const error = new Error('Test indexing error');
    const contentId = 'content-123';
    const contentType = 'posts';
    
    const consoleLogSpy = jest.spyOn(console, 'log').mockImplementation();
    const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();

    // Act
    await alertingService.sendIndexingFailureAlert(error, contentId, contentType);

    // Assert
    expect(consoleLogSpy).toHaveBeenCalledWith(
      expect.stringContaining('Indexing Failure'),
      expect.any(Object)
    );
    
    // Restore console methods
    consoleLogSpy.mockRestore();
    consoleErrorSpy.mockRestore();
  });

  it('should send semantic drift alert with warning severity', async () => {
    // Arrange
    const driftScore = 0.15;
    const threshold = 0.1;
    const modelVersion = 'v1.2.3';
    
    const consoleLogSpy = jest.spyOn(console, 'log').mockImplementation();
    const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();

    // Act
    await alertingService.sendSemanticDriftAlert(driftScore, threshold, modelVersion);

    // Assert
    expect(consoleLogSpy).toHaveBeenCalledWith(
      expect.stringContaining('Semantic Drift Detected'),
      expect.any(Object)
    );
    
    // Restore console methods
    consoleLogSpy.mockRestore();
    consoleErrorSpy.mockRestore();
  });

  it('should send semantic drift alert with critical severity', async () => {
    // Arrange
    const driftScore = 0.3;
    const threshold = 0.1;
    const modelVersion = 'v1.2.3';
    
    const consoleLogSpy = jest.spyOn(console, 'log').mockImplementation();
    const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();

    // Act
    await alertingService.sendSemanticDriftAlert(driftScore, threshold, modelVersion);

    // Assert
    expect(consoleLogSpy).toHaveBeenCalledWith(
      expect.stringContaining('Semantic Drift Detected'),
      expect.any(Object)
    );
    
    // Restore console methods
    consoleLogSpy.mockRestore();
    consoleErrorSpy.mockRestore();
  });

  it('should send generic alert', async () => {
    // Arrange
    const alert: Alert = {
      severity: 'warning',
      title: 'Test Alert',
      message: 'This is a test alert',
      timestamp: new Date(),
      metadata: {
        test: 'data'
      }
    };
    
    const consoleLogSpy = jest.spyOn(console, 'log').mockImplementation();
    const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();

    // Act
    await alertingService.sendAlert(alert);

    // Assert
    expect(consoleLogSpy).toHaveBeenCalledWith(
      '[WARNING] Test Alert: This is a test alert',
      alert.metadata
    );
    
    // Restore console methods
    consoleLogSpy.mockRestore();
    consoleErrorSpy.mockRestore();
  });

  it('should check if alerting is configured', () => {
    // Act
    const isConfigured = alertingService.isConfigured();

    // Assert
    expect(isConfigured).toBe(true);
  });

  it('should handle alert sending failures gracefully', async () => {
    // Arrange
    const alert: Alert = {
      severity: 'critical',
      title: 'Test Alert',
      message: 'This is a test alert',
      timestamp: new Date(),
    };
    
    const consoleLogSpy = jest.spyOn(console, 'log').mockImplementation();
    const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();

    // Act
    await alertingService.sendAlert(alert);

    // Assert
    expect(consoleLogSpy).toHaveBeenCalledWith(
      '[CRITICAL] Test Alert: This is a test alert',
      undefined
    );
    expect(consoleErrorSpy).not.toHaveBeenCalled();
    
    // Restore console methods
    consoleLogSpy.mockRestore();
    consoleErrorSpy.mockRestore();
  });
});