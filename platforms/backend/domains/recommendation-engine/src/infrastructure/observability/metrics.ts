// Metrics collection for the recommendation engine
import { Counter, Gauge, Histogram } from 'prom-client';

// Request metrics
export const httpRequestDuration = new Histogram({
  name: 'http_request_duration_seconds',
  help: 'Duration of HTTP requests in seconds',
  labelNames: ['method', 'route', 'status_code']
});

export const httpRequestTotal = new Counter({
  name: 'http_requests_total',
  help: 'Total number of HTTP requests',
  labelNames: ['method', 'route', 'status_code']
});

// Recommendation metrics
export const recommendationsGenerated = new Counter({
  name: 'recommendations_generated_total',
  help: 'Total number of recommendations generated',
  labelNames: ['algorithm_version']
});

export const recommendationConfidenceScore = new Histogram({
  name: 'recommendation_confidence_score',
  help: 'Distribution of recommendation confidence scores',
  buckets: [0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1.0]
});

export const userInteractions = new Counter({
  name: 'user_interactions_total',
  help: 'Total number of user interactions with recommendations',
  labelNames: ['interaction_type']
});

// Recommendation engine specific metrics
export const recommendationLatency = new Histogram({
  name: 'recommend_latency_seconds',
  help: 'Latency of recommendation generation in seconds',
  labelNames: ['algorithm_version', 'user_segment']
});

export const serveQPS = new Gauge({
  name: 'serve_qps',
  help: 'Queries per second for recommendation serving'
});

export const modelVersionDistribution = new Counter({
  name: 'model_version_distribution_total',
  help: 'Distribution of requests by model version',
  labelNames: ['model_version']
});

export const ctr = new Gauge({
  name: 'ctr',
  help: 'Click-through rate'
});

export const freshnessRatio = new Gauge({
  name: 'freshness_ratio',
  help: 'Ratio of fresh content in recommendations'
});

export const diversityScore = new Gauge({
  name: 'diversity_score',
  help: 'Diversity score of recommendations'
});

export const driftScore = new Gauge({
  name: 'drift_score',
  help: 'Model drift score'
});

// System metrics
export const databaseQueryDuration = new Histogram({
  name: 'database_query_duration_seconds',
  help: 'Duration of database queries in seconds',
  labelNames: ['query_type', 'table']
});

export const cacheHitRatio = new Gauge({
  name: 'cache_hit_ratio',
  help: 'Cache hit ratio'
});