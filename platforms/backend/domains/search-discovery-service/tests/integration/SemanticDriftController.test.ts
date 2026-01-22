import { describe, it, expect, beforeAll, afterAll } from '@jest/globals';
import { Client } from '@elastic/elasticsearch';
import { getConfig } from '../../src/bootstrap/config';
import { SemanticDriftMonitor } from '../../src/infrastructure/monitoring/SemanticDriftMonitor';
import { VectorDbClient } from '../../src/infrastructure/vectordb/VectorDbClient';
import { AlertingService } from '../../src/infrastructure/alerting/AlertingService';

describe('SemanticDriftController', () => {
  let semanticDriftMonitor: SemanticDriftMonitor;
  let vectorDbClient: VectorDbClient;
  let alertingService: AlertingService;

  beforeAll(async () => {
    // Initialize services
    const config = getConfig();
    
    vectorDbClient = new VectorDbClient();
    alertingService = new AlertingService();
    
    semanticDriftMonitor = new SemanticDriftMonitor(
      vectorDbClient,
      alertingService,
      0.1, // drift threshold
      1000 // check interval (1 second for testing)
    );
  });

  afterAll(async () => {
    // Clean up
    if (semanticDriftMonitor.isMonitoringRunning()) {
      await semanticDriftMonitor.stopMonitoring();
    }
  });

  it('should calculate cosine similarity correctly', () => {
    // @ts-ignore - accessing private method for testing
    const similarity = semanticDriftMonitor.calculateCosineSimilarity([1, 0, 0], [0, 1, 0]);
    
    expect(similarity).toBeCloseTo(0); // Orthogonal vectors should have 0 cosine similarity
  });

  it('should calculate Euclidean distance correctly', () => {
    // @ts-ignore - accessing private method for testing
    const distance = semanticDriftMonitor.calculateEuclideanDistance([0, 0, 0], [3, 4, 0]);
    
    expect(distance).toBeCloseTo(5); // Should be 5 (3-4-5 triangle)
  });

  it('should calculate average vector correctly', () => {
    const vectors = [
      [1, 2, 3],
      [4, 5, 6],
      [7, 8, 9]
    ];
    
    // @ts-ignore - accessing private method for testing
    const average = semanticDriftMonitor.calculateAverageVector(vectors);
    
    expect(average).toEqual([4, 5, 6]); // Average of each dimension
  });

  it('should normalize vector to probability distribution', () => {
    const vector = [1, 2, 3];
    
    // @ts-ignore - accessing private method for testing
    const normalized = semanticDriftMonitor.normalizeToProbability(vector);
    
    const sum = normalized.reduce((acc, val) => acc + val, 0);
    expect(sum).toBeCloseTo(1); // Should sum to 1
    expect(normalized.every(val => val >= 0)).toBe(true); // All values should be non-negative
  });

  it('should calculate Kullback-Leibler divergence', () => {
    const p = [0.5, 0.5];
    const q = [0.5, 0.5];
    
    // @ts-ignore - accessing private method for testing
    const divergence = semanticDriftMonitor.calculateKLDivergence(p, q);
    
    expect(divergence).toBeCloseTo(0); // Identical distributions should have 0 KL divergence
  });

  it('should calculate Jensen-Shannon divergence', () => {
    const vectorA = [0.5, 0.5];
    const vectorB = [0.5, 0.5];
    
    // @ts-ignore - accessing private method for testing
    const divergence = semanticDriftMonitor.calculateJensenShannonDivergence(vectorA, vectorB);
    
    expect(divergence).toBeCloseTo(0); // Identical distributions should have 0 JS divergence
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

  it('should start and stop monitoring', async () => {
    // Start monitoring
    await semanticDriftMonitor.startMonitoring();
    expect(semanticDriftMonitor.isMonitoringRunning()).toBe(true);
    
    // Stop monitoring
    await semanticDriftMonitor.stopMonitoring();
    expect(semanticDriftMonitor.isMonitoringRunning()).toBe(false);
  });

  it('should set drift threshold and check interval', () => {
    const newThreshold = 0.15;
    const newInterval = 2000;
    
    semanticDriftMonitor.setDriftThreshold(newThreshold);
    semanticDriftMonitor.setCheckInterval(newInterval);
    
    // @ts-ignore - accessing private properties for testing
    expect(semanticDriftMonitor.driftThreshold).toBe(newThreshold);
    // @ts-ignore - accessing private properties for testing
    expect(semanticDriftMonitor.checkInterval).toBe(newInterval);
  });

  it('should get monitoring status', () => {
    const status = semanticDriftMonitor.isMonitoringRunning();
    expect(typeof status).toBe('boolean');
  });
});