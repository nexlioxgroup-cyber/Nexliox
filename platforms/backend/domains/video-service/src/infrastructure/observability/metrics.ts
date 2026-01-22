import * as client from 'prom-client';

// Create a Registry which registers the metrics
const register = new client.Registry();

// Add a default label which is added to all metrics
register.setDefaultLabels({
  app: 'video-service'
});

// Enable the collection of default metrics
client.collectDefaultMetrics({ register });

// Custom metrics
export const transcodingLatency = new client.Histogram({
  name: 'transcoding_latency_seconds',
  help: 'Latency of transcoding operations',
  labelNames: ['profile', 'status'],
  buckets: [1, 5, 10, 30, 60, 120, 300]
});

export const transcodingSuccessRate = new client.Counter({
  name: 'transcoding_success_total',
  help: 'Total number of successful transcoding operations',
  labelNames: ['profile']
});

export const transcodingFailureRate = new client.Counter({
  name: 'transcoding_failure_total',
  help: 'Total number of failed transcoding operations',
  labelNames: ['profile', 'error_type']
});

export const viewValidationTruePositiveRate = new client.Gauge({
  name: 'view_validation_true_positive_rate',
  help: 'True positive rate of view validation'
});

export const viewsIngestedPerMinute = new client.Counter({
  name: 'views_ingested_per_minute_total',
  help: 'Total number of views ingested per minute'
});

export const storageCostPerMonth = new client.Gauge({
  name: 'storage_cost_per_month',
  help: 'Monthly storage cost in USD'
});

export const copyrightMatchesDetected = new client.Counter({
  name: 'copyright_matches_detected_total',
  help: 'Total number of copyright matches detected',
  labelNames: ['match_type']
});

export const copyrightDisputesOpened = new client.Counter({
  name: 'copyright_disputes_opened_total',
  help: 'Total number of copyright disputes opened'
});

// New metrics for fraud detection
export const duplicateFingerprintsDetected = new client.Counter({
  name: 'duplicate_fingerprints_detected_total',
  help: 'Total number of duplicate fingerprints detected',
  labelNames: ['detection_type']
});

export const abnormalIPPatternsDetected = new client.Counter({
  name: 'abnormal_ip_patterns_detected_total',
  help: 'Total number of abnormal IP patterns detected',
  labelNames: ['pattern_type']
});

export const fraudulentViewsFlagged = new client.Counter({
  name: 'fraudulent_views_flagged_total',
  help: 'Total number of fraudulent views flagged',
  labelNames: ['fraud_type']
});

// New metrics for upload operations
export const uploadSuccessRate = new client.Counter({
  name: 'upload_success_total',
  help: 'Total number of successful uploads',
  labelNames: ['upload_type']
});

export const uploadFailureRate = new client.Counter({
  name: 'upload_failure_total',
  help: 'Total number of failed uploads',
  labelNames: ['upload_type', 'error_type']
});

export const uploadSizeBytes = new client.Histogram({
  name: 'upload_size_bytes',
  help: 'Distribution of upload sizes',
  buckets: [1024, 10240, 102400, 1048576, 10485760, 104857600, 1073741824] // 1KB to 1GB
});

// New metrics for video processing
export const thumbnailGenerationLatency = new client.Histogram({
  name: 'thumbnail_generation_latency_seconds',
  help: 'Latency of thumbnail generation operations',
  buckets: [1, 5, 10, 30, 60]
});

export const waveformGenerationLatency = new client.Histogram({
  name: 'waveform_generation_latency_seconds',
  help: 'Latency of waveform generation operations',
  buckets: [1, 5, 10, 30, 60]
});

export const captionGenerationLatency = new client.Histogram({
  name: 'caption_generation_latency_seconds',
  help: 'Latency of caption generation operations',
  buckets: [1, 5, 10, 30, 60, 120, 300]
});

// New metrics for AI content analysis
export const contentSafetyViolations = new client.Counter({
  name: 'content_safety_violations_total',
  help: 'Total number of content safety violations detected',
  labelNames: ['violation_type', 'action_taken']
});

export const aiAnalysisLatency = new client.Histogram({
  name: 'ai_analysis_latency_seconds',
  help: 'Latency of AI content analysis operations',
  buckets: [1, 5, 10, 30, 60, 120, 300]
});

// New metrics for geo-restrictions
export const geoRestrictionBlocks = new client.Counter({
  name: 'geo_restriction_blocks_total',
  help: 'Total number of geo-restriction blocks',
  labelNames: ['region']
});

// New metrics for data retention
export const dataRetentionDeletions = new client.Counter({
  name: 'data_retention_deletions_total',
  help: 'Total number of records deleted due to data retention policies',
  labelNames: ['entity_type']
});

export const dataRetentionAnonymizations = new client.Counter({
  name: 'data_retention_anonymizations_total',
  help: 'Total number of records anonymized due to data retention policies',
  labelNames: ['entity_type']
});

// New metrics for DRM
export const drmLicenseRequests = new client.Counter({
  name: 'drm_license_requests_total',
  help: 'Total number of DRM license requests',
  labelNames: ['license_type', 'status']
});

// New metrics for playlist patterns
export const playlistPatternRequests = new client.Counter({
  name: 'playlist_pattern_requests_total',
  help: 'Total number of playlist pattern requests',
  labelNames: ['pattern_type']
});

// New metrics for transcoding pool
export const transcodingQueueDepth = new client.Gauge({
  name: 'transcoding_queue_depth',
  help: 'Current depth of transcoding queue'
});

export const transcodingWorkersActive = new client.Gauge({
  name: 'transcoding_workers_active',
  help: 'Number of active transcoding workers',
  labelNames: ['worker_type']
});

export const transcodingJobsCompleted = new client.Counter({
  name: 'transcoding_jobs_completed_total',
  help: 'Total number of transcoding jobs completed',
  labelNames: ['worker_type', 'status']
});

export const transcodingJobsFailed = new client.Counter({
  name: 'transcoding_jobs_failed_total',
  help: 'Total number of transcoding jobs failed',
  labelNames: ['worker_type', 'error_type']
});

// New metrics for video views
export const videoViewsTotal = new client.Counter({
  name: 'video_views_total',
  help: 'Total number of video views',
  labelNames: ['video_status', 'view_type']
});

export const creditedViewsTotal = new client.Counter({
  name: 'credited_views_total',
  help: 'Total number of credited video views',
  labelNames: ['video_status']
});

// New metrics for view aggregation
export const videoViewsAggregated = new client.Counter({
  name: 'video_views_aggregated_total',
  help: 'Total number of video views aggregated',
  labelNames: ['aggregation_type']
});

export const videoViewCreditsApplied = new client.Counter({
  name: 'video_view_credits_applied_total',
  help: 'Total number of video view credits applied',
  labelNames: ['credit_type', 'status']
});

// New metrics for video uploads
export const videoUploadsTotal = new client.Counter({
  name: 'video_uploads_total',
  help: 'Total number of video uploads',
  labelNames: ['status', 'upload_method']
});

// New metrics for video processing
export const videoProcessingLatency = new client.Histogram({
  name: 'video_processing_latency_seconds',
  help: 'Latency of video processing operations',
  labelNames: ['processing_type', 'status'],
  buckets: [1, 5, 10, 30, 60, 120, 300, 600]
});

// New metrics for fraud detection
export const fraudDetectionLatency = new client.Histogram({
  name: 'fraud_detection_latency_seconds',
  help: 'Latency of fraud detection operations',
  buckets: [1, 5, 10, 30, 60]
});

// New metrics for AI Gateway
export const aiGatewayRequestsTotal = new client.Counter({
  name: 'ai_gateway_requests_total',
  help: 'Total number of AI Gateway requests',
  labelNames: ['service_type', 'status']
});

export const aiGatewayLatency = new client.Histogram({
  name: 'ai_gateway_latency_seconds',
  help: 'Latency of AI Gateway requests',
  labelNames: ['service_type'],
  buckets: [1, 5, 10, 30, 60, 120]
});

// New metrics for cache performance
export const cacheHitRate = new client.Gauge({
  name: 'cache_hit_rate',
  help: 'Cache hit rate percentage'
});

export const cacheMissRate = new client.Gauge({
  name: 'cache_miss_rate',
  help: 'Cache miss rate percentage'
});

// New metrics for database performance
export const databaseQueryLatency = new client.Histogram({
  name: 'database_query_latency_seconds',
  help: 'Latency of database queries',
  labelNames: ['query_type', 'table'],
  buckets: [0.01, 0.05, 0.1, 0.5, 1, 5, 10]
});

// New metrics for API performance
export const apiRequestLatency = new client.Histogram({
  name: 'api_request_latency_seconds',
  help: 'Latency of API requests',
  labelNames: ['endpoint', 'method', 'status_code'],
  buckets: [0.01, 0.05, 0.1, 0.5, 1, 5, 10, 30]
});

export const apiRequestTotal = new client.Counter({
  name: 'api_request_total',
  help: 'Total number of API requests',
  labelNames: ['endpoint', 'method', 'status_code']
});

// Register the custom metrics
register.registerMetric(transcodingLatency);
register.registerMetric(transcodingSuccessRate);
register.registerMetric(transcodingFailureRate);
register.registerMetric(viewValidationTruePositiveRate);
register.registerMetric(viewsIngestedPerMinute);
register.registerMetric(storageCostPerMonth);
register.registerMetric(copyrightMatchesDetected);
register.registerMetric(copyrightDisputesOpened);
register.registerMetric(duplicateFingerprintsDetected);
register.registerMetric(abnormalIPPatternsDetected);
register.registerMetric(fraudulentViewsFlagged);
register.registerMetric(uploadSuccessRate);
register.registerMetric(uploadFailureRate);
register.registerMetric(uploadSizeBytes);
register.registerMetric(thumbnailGenerationLatency);
register.registerMetric(waveformGenerationLatency);
register.registerMetric(captionGenerationLatency);
register.registerMetric(contentSafetyViolations);
register.registerMetric(aiAnalysisLatency);
register.registerMetric(geoRestrictionBlocks);
register.registerMetric(dataRetentionDeletions);
register.registerMetric(dataRetentionAnonymizations);
register.registerMetric(drmLicenseRequests);
register.registerMetric(playlistPatternRequests);
register.registerMetric(transcodingQueueDepth);
register.registerMetric(transcodingWorkersActive);
register.registerMetric(transcodingJobsCompleted);
register.registerMetric(transcodingJobsFailed);

// Register new metrics
register.registerMetric(videoViewsTotal);
register.registerMetric(creditedViewsTotal);
register.registerMetric(videoViewsAggregated);
register.registerMetric(videoViewCreditsApplied);
register.registerMetric(videoUploadsTotal);
register.registerMetric(videoProcessingLatency);
register.registerMetric(fraudDetectionLatency);
register.registerMetric(aiGatewayRequestsTotal);
register.registerMetric(aiGatewayLatency);
register.registerMetric(cacheHitRate);
register.registerMetric(cacheMissRate);
register.registerMetric(databaseQueryLatency);
register.registerMetric(apiRequestLatency);
register.registerMetric(apiRequestTotal);

export const metricsRegister = register;