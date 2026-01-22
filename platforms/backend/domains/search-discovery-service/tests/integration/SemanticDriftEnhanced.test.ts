import { describe, it, expect, beforeEach, afterEach } from '@jest/globals';
import { SemanticDriftMonitor } from '../../src/infrastructure/monitoring/SemanticDriftMonitor';
import { VectorDbClient } from '../../src/infrastructure/vectordb/VectorDbClient';
import { AlertingService } from '../../src/infrastructure/alerting/AlertingService';

// Mock the dependencies
jest.mock('../../src/infrastructure/vectordb/VectorDbClient');
jest.mock('../../src/infrastructure/alerting/AlertingService');

describe('SemanticDriftEnhanced', () => {
  let semanticDriftMonitor: SemanticDriftMonitor;
  let mockVectorDbClient: jest.Mocked<VectorDbClient>;
  let mockAlertingService: jest.Mocked<AlertingService>;

  beforeEach(() => {
    // Create mock instances
    mockVectorDbClient = new VectorDbClient() as jest.Mocked<VectorDbClient>;
    mockAlertingService = new AlertingService() as jest.Mocked<AlertingService>;
    
    // Create the monitor with mocks
    semanticDriftMonitor = new SemanticDriftMonitor(
      mockVectorDbClient,
      mockAlertingService,
      0.1, // drift threshold
      1000 // check interval (1 second for testing)
    );
  });

  afterEach(() => {
    // Clean up any timers
    jest.clearAllTimers();
  });

  it('should calculate detailed drift metrics correctly', () => {
    // @ts-ignore - accessing private method for testing
    const metrics = semanticDriftMonitor.calculateDetailedDriftMetrics();
    
    expect(metrics).toBeDefined();
    expect(metrics.overallScore).toBeGreaterThanOrEqual(0);
    expect(metrics.overallScore).toBeLessThanOrEqual(1);
    expect(metrics.cosineSimilarity).toBeGreaterThanOrEqual(0);
    expect(metrics.cosineSimilarity).toBeLessThanOrEqual(1);
    expect(metrics.euclideanDistance).toBeGreaterThanOrEqual(0);
    expect(metrics.jensenShannonDivergence).toBeGreaterThanOrEqual(0);
    expect(metrics.jensenShannonDivergence).toBeLessThanOrEqual(1);
    expect(metrics.contentType).toBeDefined();
    expect(metrics.region).toBeDefined();
    expect(metrics.sampleSize).toBeGreaterThan(0);
    expect(metrics.timestamp).toBeInstanceOf(Date);
  });

  it('should calculate average vector correctly', () => {
    const vectors = [
      [1, 2, 3],
      [4, 5, 6],
      [7, 8, 9]
    ];
    
    // @ts-ignore - accessing private method for testing
    const average = semanticDriftMonitor.calculateAverageVector(vectors);
    
    expect(average).toEqual([4, 5, 6]); // Average of [1,4,7], [2,5,8], [3,6,9]
  });

  it('should calculate cosine similarity correctly', () => {
    const vectorA = [1, 0, 0];
    const vectorB = [0, 1, 0];
    
    // @ts-ignore - accessing private method for testing
    const similarity = semanticDriftMonitor.calculateCosineSimilarity(vectorA, vectorB);
    
    expect(similarity).toBeCloseTo(0); // Orthogonal vectors have 0 cosine similarity
  });

  it('should calculate Euclidean distance correctly', () => {
    const vectorA = [0, 0, 0];
    const vectorB = [3, 4, 0];
    
    // @ts-ignore - accessing private method for testing
    const distance = semanticDriftMonitor.calculateEuclideanDistance(vectorA, vectorB);
    
    expect(distance).toBeCloseTo(5); // Distance should be 5 (3-4-5 triangle)
  });

  it('should calculate Jensen-Shannon divergence correctly', () => {
    const vectorA = [0.5, 0.5];
    const vectorB = [0.5, 0.5];
    
    // @ts-ignore - accessing private method for testing
    const divergence = semanticDriftMonitor.calculateJensenShannonDivergence(vectorA, vectorB);
    
    expect(divergence).toBeCloseTo(0); // Identical distributions have 0 JS divergence
  });

  it('should normalize vector to probability distribution correctly', () => {
    const vector = [1, 2, 3];
    
    // @ts-ignore - accessing private method for testing
    const normalized = semanticDriftMonitor.normalizeToProbability(vector);
    
    const sum = normalized.reduce((acc, val) => acc + val, 0);
    expect(sum).toBeCloseTo(1); // Should sum to 1
    expect(normalized.every(val => val >= 0)).toBe(true); // All values should be non-negative
  });

  it('should calculate Kullback-Leibler divergence correctly', () => {
    const p = [0.5, 0.5];
    const q = [0.5, 0.5];
    
    // @ts-ignore - accessing private method for testing
    const divergence = semanticDriftMonitor.calculateKLDivergence(p, q);
    
    expect(divergence).toBeCloseTo(0); // Identical distributions have 0 KL divergence
  });

  it('should send detailed drift alert', async () => {
    const driftMetrics = {
      overallScore: 0.25,
      cosineSimilarity: 0.3,
      euclideanDistance: 0.2,
      jensenShannonDivergence: 0.1,
      contentType: 'posts',
      region: 'us-east',
      sampleSize: 500,
      timestamp: new Date()
    };
    
    // @ts-ignore - accessing private method for testing
    await semanticDriftMonitor.sendDetailedDriftAlert(driftMetrics);
    
    expect(mockAlertingService.sendAlert).toHaveBeenCalled();
  });

  it('should send periodic status update', async () => {
    const driftMetrics = {
      overallScore: 0.05,
      cosineSimilarity: 0.1,
      euclideanDistance: 0.05,
      jensenShannonDivergence: 0.02,
      contentType: 'videos',
      region: 'eu-central',
      sampleSize: 300,
      timestamp: new Date()
    };
    
    // @ts-ignore - accessing private method for testing
    await semanticDriftMonitor.sendPeriodicStatusUpdate(driftMetrics);
    
    // We expect the alert to be sent because it's a periodic update
    expect(mockAlertingService.sendAlert).toHaveBeenCalled();
  });

  it('should calculate actual drift metrics', async () => {
    const baselineVectors = [
      [0.1, 0.2, 0.3],
      [0.4, 0.5, 0.6],
      [0.7, 0.8, 0.9]
    ];
    
    const currentVectors = [
      [0.15, 0.25, 0.35],
      [0.45, 0.55, 0.65],
      [0.75, 0.85, 0.95]
    ];
    
    // @ts-ignore - accessing private method for testing
    const metrics = await semanticDriftMonitor.calculateActualDriftMetrics(baselineVectors, currentVectors);
    
    expect(metrics).toBeDefined();
    expect(metrics.overallScore).toBeGreaterThanOrEqual(0);
    expect(metrics.overallScore).toBeLessThanOrEqual(1);
    expect(metrics.cosineSimilarity).toBeGreaterThanOrEqual(0);
    expect(metrics.cosineSimilarity).toBeLessThanOrEqual(1);
    expect(metrics.euclideanDistance).toBeGreaterThanOrEqual(0);
    expect(metrics.jensenShannonDivergence).toBeGreaterThanOrEqual(0);
    expect(metrics.jensenShannonDivergence).toBeLessThanOrEqual(1);
  });

  it('should handle empty vectors in actual drift metrics calculation', async () => {
    const baselineVectors: number[][] = [];
    const currentVectors: number[][] = [];
    
    // @ts-ignore - accessing private method for testing
    const metrics = await semanticDriftMonitor.calculateActualDriftMetrics(baselineVectors, currentVectors);
    
    expect(metrics.overallScore).toBe(0);
    expect(metrics.cosineSimilarity).toBe(0);
    expect(metrics.euclideanDistance).toBe(0);
    expect(metrics.jensenShannonDivergence).toBe(0);
  });
});