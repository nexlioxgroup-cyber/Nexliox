import * as client from 'prom-client';

// Create a Registry which registers the metrics
const register = new client.Registry();

// Add a default label which is added to all metrics
register.setDefaultLabels({
  app: 'social-feed-service'
});

// Enable the collection of default metrics
client.collectDefaultMetrics({ register });

// Custom metrics
export const feedLatency = new client.Histogram({
  name: 'feed_latency_seconds',
  help: 'Latency of feed operations',
  labelNames: ['operation', 'status'],
  buckets: [0.01, 0.05, 0.1, 0.5, 1, 5]
});

export const postCreationRate = new client.Counter({
  name: 'post_creation_total',
  help: 'Total number of post creations',
  labelNames: ['status']
});

export const moderationQueueSize = new client.Gauge({
  name: 'moderation_queue_size',
  help: 'Current size of the moderation queue'
});

export const feedCacheHitRate = new client.Gauge({
  name: 'feed_cache_hit_rate',
  help: 'Cache hit rate for feed operations',
  labelNames: ['cache_type']
});

export const rankingLatency = new client.Histogram({
  name: 'ranking_latency_seconds',
  help: 'Latency of ranking operations',
  buckets: [0.01, 0.05, 0.1, 0.5, 1, 5]
});

// Register the custom metrics
register.registerMetric(feedLatency);
register.registerMetric(postCreationRate);
register.registerMetric(moderationQueueSize);
register.registerMetric(feedCacheHitRate);
register.registerMetric(rankingLatency);

export const metricsRegister = register;