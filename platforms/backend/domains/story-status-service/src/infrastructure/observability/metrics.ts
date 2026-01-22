import * as client from 'prom-client';

// Create a Registry which registers the metrics
const register = new client.Registry();

// Add a default label which is added to all metrics
register.setDefaultLabels({
  app: 'story-status-service',
  version: '1.0.0'
});

// Enable the collection of default metrics
client.collectDefaultMetrics({ register });

// Custom metrics
export const storiesUploadRate = new client.Counter({
  name: 'stories_upload_rate_total',
  help: 'Total number of story uploads',
  labelNames: ['type', 'user_tier']
});

export const storyViewRate = new client.Counter({
  name: 'story_view_rate_total',
  help: 'Total number of story views',
  labelNames: ['type', 'story_visibility']
});

export const storyExpireCleanupRate = new client.Counter({
  name: 'story_expire_cleanup_rate_total',
  help: 'Total number of expired stories cleaned up'
});

export const storyModerationQueueSize = new client.Gauge({
  name: 'story_moderation_queue_size',
  help: 'Current size of the story moderation queue'
});

export const draftsSaveRate = new client.Counter({
  name: 'drafts_save_rate_total',
  help: 'Total number of drafts saved',
  labelNames: ['user_id']
});

export const renderJobLatency = new client.Histogram({
  name: 'render_job_latency_seconds',
  help: 'Latency of render jobs',
  labelNames: ['job_type', 'status', 'template_type'],
  buckets: [0.1, 0.5, 1, 5, 10, 30, 60]
});

export const assetUploadSuccessRate = new client.Counter({
  name: 'asset_upload_success_rate_total',
  help: 'Total number of successful asset uploads',
  labelNames: ['asset_type', 'file_size_range']
});

export const licenseChecksPerMinute = new client.Counter({
  name: 'license_checks_per_minute_total',
  help: 'Total number of license checks per minute',
  labelNames: ['region', 'license_status']
});

// New enhanced metrics
export const userEngagementScore = new client.Gauge({
  name: 'user_engagement_score',
  help: 'User engagement score based on interactions',
  labelNames: ['user_id', 'time_period']
});

export const storyInteractionRate = new client.Counter({
  name: 'story_interaction_rate_total',
  help: 'Total number of story interactions',
  labelNames: ['interaction_type', 'story_type']
});

export const templateUsageRate = new client.Counter({
  name: 'template_usage_rate_total',
  help: 'Total number of template usages',
  labelNames: ['template_id', 'template_category']
});

export const draftRetentionRate = new client.Counter({
  name: 'draft_retention_rate_total',
  help: 'Total number of draft retention extensions',
  labelNames: ['user_id']
});

export const blockingOperationsRate = new client.Counter({
  name: 'blocking_operations_rate_total',
  help: 'Total number of blocking operations',
  labelNames: ['operation_type', 'user_id']
});

export const errorRate = new client.Counter({
  name: 'error_rate_total',
  help: 'Total number of errors by type',
  labelNames: ['error_type', 'endpoint', 'severity']
});

export const responseTime = new client.Histogram({
  name: 'response_time_seconds',
  help: 'Response time in seconds',
  labelNames: ['endpoint', 'method', 'status_code'],
  buckets: [0.01, 0.05, 0.1, 0.5, 1, 5, 10]
});

export const activeUsers = new client.Gauge({
  name: 'active_users_count',
  help: 'Number of active users in the last 5 minutes',
  labelNames: ['user_type']
});

export const databaseQueryDuration = new client.Histogram({
  name: 'database_query_duration_seconds',
  help: 'Database query duration in seconds',
  labelNames: ['query_type', 'table_name'],
  buckets: [0.001, 0.01, 0.1, 0.5, 1, 5]
});

export const cacheHitRate = new client.Gauge({
  name: 'cache_hit_rate',
  help: 'Cache hit rate percentage',
  labelNames: ['cache_type']
});

// Security metrics
export const securityEvents = new client.Counter({
  name: 'security_events_total',
  help: 'Total number of security events',
  labelNames: ['event_type', 'severity', 'user_id']
});

export const rateLimitViolations = new client.Counter({
  name: 'rate_limit_violations_total',
  help: 'Total number of rate limit violations',
  labelNames: ['endpoint', 'user_id']
});

// Background job metrics
export const backgroundJobSuccessRate = new client.Counter({
  name: 'background_job_success_rate_total',
  help: 'Total number of successful background jobs',
  labelNames: ['job_type']
});

export const backgroundJobFailureRate = new client.Counter({
  name: 'background_job_failure_rate_total',
  help: 'Total number of failed background jobs',
  labelNames: ['job_type', 'error_type']
});

// Register the custom metrics
register.registerMetric(storiesUploadRate);
register.registerMetric(storyViewRate);
register.registerMetric(storyExpireCleanupRate);
register.registerMetric(storyModerationQueueSize);
register.registerMetric(draftsSaveRate);
register.registerMetric(renderJobLatency);
register.registerMetric(assetUploadSuccessRate);
register.registerMetric(licenseChecksPerMinute);
register.registerMetric(userEngagementScore);
register.registerMetric(storyInteractionRate);
register.registerMetric(templateUsageRate);
register.registerMetric(draftRetentionRate);
register.registerMetric(blockingOperationsRate);
register.registerMetric(errorRate);
register.registerMetric(responseTime);
register.registerMetric(activeUsers);
register.registerMetric(databaseQueryDuration);
register.registerMetric(cacheHitRate);
register.registerMetric(securityEvents);
register.registerMetric(rateLimitViolations);
register.registerMetric(backgroundJobSuccessRate);
register.registerMetric(backgroundJobFailureRate);

export const metricsRegister = register;