import * as client from 'prom-client';

// Create a Registry which registers the metrics
const register = new client.Registry();

// Add a default label which is added to all metrics
register.setDefaultLabels({
  app: 'user-profile-service'
});

// Enable the collection of default metrics
client.collectDefaultMetrics({ register });

// Custom metrics
export const profileReadLatency = new client.Histogram({
  name: 'profile_read_latency_seconds',
  help: 'Latency of profile read operations',
  labelNames: ['status'],
  buckets: [0.01, 0.05, 0.1, 0.5, 1, 5]
});

export const profileUpdateRate = new client.Counter({
  name: 'profile_update_total',
  help: 'Total number of profile updates',
  labelNames: ['status']
});

export const kycTurnaroundSeconds = new client.Histogram({
  name: 'kyc_turnaround_seconds',
  help: 'Time taken for KYC verification',
  buckets: [30, 60, 120, 300, 600, 1800, 3600]
});

export const profileEditRateLimitHits = new client.Counter({
  name: 'profile_edit_rate_limit_hits_total',
  help: 'Total number of rate limit hits for profile edits',
  labelNames: ['user_type']
});

// Register the custom metrics
register.registerMetric(profileReadLatency);
register.registerMetric(profileUpdateRate);
register.registerMetric(kycTurnaroundSeconds);
register.registerMetric(profileEditRateLimitHits);

export const metricsRegister = register;