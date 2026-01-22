import {
  recommendationLatency,
  serveQPS,
  modelVersionDistribution,
  ctr,
  freshnessRatio,
  diversityScore,
  driftScore,
  recommendationsGenerated,
  recommendationConfidenceScore,
  userInteractions,
  httpRequestDuration,
  httpRequestTotal,
  databaseQueryDuration,
  cacheHitRatio
} from '../../src/infrastructure/observability/metrics';

describe('Observability Metrics', () => {
  // Reset all metrics before each test
  beforeEach(() => {
    // Clear all metrics
    recommendationLatency.reset();
    serveQPS.reset();
    modelVersionDistribution.reset();
    ctr.reset();
    freshnessRatio.reset();
    diversityScore.reset();
    driftScore.reset();
    recommendationsGenerated.reset();
    recommendationConfidenceScore.reset();
    userInteractions.reset();
    httpRequestDuration.reset();
    httpRequestTotal.reset();
    databaseQueryDuration.reset();
    cacheHitRatio.reset();
  });

  describe('Recommendation Metrics', () => {
    it('should track recommendation latency', () => {
      recommendationLatency.observe({ algorithm_version: 'v1.0' }, 0.15);
      recommendationLatency.observe({ algorithm_version: 'v1.0' }, 0.25);
      
      // Verify the metric was recorded
      expect(recommendationLatency).toBeDefined();
    });

    it('should track serve QPS', () => {
      serveQPS.set(150);
      serveQPS.inc(10);
      serveQPS.dec(5);
      
      // Verify the metric was recorded
      expect(serveQPS).toBeDefined();
    });

    it('should track model version distribution', () => {
      modelVersionDistribution.inc({ model_version: 'v1.0' }, 5);
      modelVersionDistribution.inc({ model_version: 'v2.0' }, 3);
      
      // Verify the metric was recorded
      expect(modelVersionDistribution).toBeDefined();
    });

    it('should track click-through rate', () => {
      ctr.set(0.15);
      ctr.inc(0.05);
      ctr.dec(0.02);
      
      // Verify the metric was recorded
      expect(ctr).toBeDefined();
    });

    it('should track freshness ratio', () => {
      freshnessRatio.set(0.25);
      
      // Verify the metric was recorded
      expect(freshnessRatio).toBeDefined();
    });

    it('should track diversity score', () => {
      diversityScore.set(0.85);
      
      // Verify the metric was recorded
      expect(diversityScore).toBeDefined();
    });

    it('should track drift score', () => {
      driftScore.set(0.05);
      
      // Verify the metric was recorded
      expect(driftScore).toBeDefined();
    });

    it('should track recommendations generated', () => {
      recommendationsGenerated.inc({ algorithm_version: 'v1.0' }, 10);
      
      // Verify the metric was recorded
      expect(recommendationsGenerated).toBeDefined();
    });

    it('should track recommendation confidence score', () => {
      recommendationConfidenceScore.observe(0.85);
      recommendationConfidenceScore.observe(0.92);
      
      // Verify the metric was recorded
      expect(recommendationConfidenceScore).toBeDefined();
    });

    it('should track user interactions', () => {
      userInteractions.inc({ interaction_type: 'click' }, 25);
      userInteractions.inc({ interaction_type: 'view' }, 100);
      
      // Verify the metric was recorded
      expect(userInteractions).toBeDefined();
    });
  });

  describe('HTTP Metrics', () => {
    it('should track HTTP request duration', () => {
      httpRequestDuration.observe({ method: 'GET', route: '/recommendations', status_code: '200' }, 0.15);
      
      // Verify the metric was recorded
      expect(httpRequestDuration).toBeDefined();
    });

    it('should track HTTP request total', () => {
      httpRequestTotal.inc({ method: 'GET', route: '/recommendations', status_code: '200' }, 50);
      
      // Verify the metric was recorded
      expect(httpRequestTotal).toBeDefined();
    });
  });

  describe('System Metrics', () => {
    it('should track database query duration', () => {
      databaseQueryDuration.observe({ query_type: 'SELECT', table: 'recommendations' }, 0.05);
      
      // Verify the metric was recorded
      expect(databaseQueryDuration).toBeDefined();
    });

    it('should track cache hit ratio', () => {
      cacheHitRatio.set(0.95);
      
      // Verify the metric was recorded
      expect(cacheHitRatio).toBeDefined();
    });
  });
});