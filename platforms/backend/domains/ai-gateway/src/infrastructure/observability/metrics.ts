import * as client from "prom-client";

// Create a Registry which registers the metrics
const register = new client.Registry();

// Add a default label which is added to all metrics
register.setDefaultLabels({
  app: "ai-gateway",
});

// Enable the collection of default metrics
client.collectDefaultMetrics({ register });

// AI Service Metrics
export const aiRequestLatency = new client.Histogram({
  name: "ai_request_latency_seconds",
  help: "Latency of AI service requests",
  labelNames: ["service", "model", "status"],
  buckets: [0.01, 0.05, 0.1, 0.2, 0.5, 1, 2, 5, 10, 30],
});

export const aiRequestCount = new client.Counter({
  name: "ai_request_total",
  help: "Total number of AI requests",
  labelNames: ["service", "model", "status"],
});

export const aiModelErrorCount = new client.Counter({
  name: "ai_model_errors_total",
  help: "Total number of AI model errors",
  labelNames: ["model", "error_type"],
});

export const aiCostTotal = new client.Gauge({
  name: "ai_cost_total_usd",
  help: "Total AI service costs in USD",
  labelNames: ["model"],
});

export const aiTokenUsage = new client.Counter({
  name: "ai_token_usage_total",
  help: "Total AI token usage",
  labelNames: ["model", "token_type"],
});

export const aiRateLimitExceeded = new client.Counter({
  name: "ai_rate_limit_exceeded_total",
  help: "Total number of rate limit exceeded events",
  labelNames: ["service"],
});

export const aiModelSuccessCount = new client.Counter({
  name: "ai_model_success_total",
  help: "Total number of successful model responses",
  labelNames: ["model"],
});

export const aiModerationScore = new client.Histogram({
  name: "ai_moderation_score",
  help: "Distribution of moderation scores",
  labelNames: ["category"],
  buckets: [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1],
});

export const aiEmbeddingDimensions = new client.Gauge({
  name: "ai_embedding_dimensions",
  help: "Dimensions of generated embeddings",
  labelNames: ["model"],
});

export const aiBatchSize = new client.Histogram({
  name: "ai_batch_size",
  help: "Size of batch requests",
  buckets: [1, 5, 10, 20, 50, 100],
});

export const aiServiceAvailability = new client.Gauge({
  name: "ai_service_availability",
  help: "Availability of AI services (0 = down, 1 = up)",
  labelNames: ["service"],
});

// Compliance Metrics
export const dsrExportRequests = new client.Counter({
  name: "dsr_export_requests_total",
  help: "Total number of DSR export requests",
  labelNames: ["status"],
});

export const dsrDeletionRequests = new client.Counter({
  name: "dsr_deletion_requests_total",
  help: "Total number of DSR deletion requests",
  labelNames: ["status"],
});

export const dsrAnonymizationRequests = new client.Counter({
  name: "dsr_anonymization_requests_total",
  help: "Total number of DSR anonymization requests",
  labelNames: ["status"],
});

export const dsrDataProcessed = new client.Counter({
  name: "dsr_data_processed_total",
  help: "Total amount of data processed for DSR requests",
  labelNames: ["request_type", "unit"],
});

// Model Management Metrics
export const modelVersionDeployed = new client.Counter({
  name: "model_version_deployed_total",
  help: "Total number of model version deployments",
  labelNames: ["model_name", "version"],
});

export const modelDriftDetected = new client.Counter({
  name: "model_drift_detected_total",
  help: "Total number of model drift detections",
  labelNames: ["model_name", "drift_type"],
});

export const modelHealthScore = new client.Gauge({
  name: "model_health_score",
  help: "Health score of models (0-100)",
  labelNames: ["model_name"],
});

export const featureFlagEnabled = new client.Gauge({
  name: "feature_flag_enabled",
  help: "Feature flag status (0 = disabled, 1 = enabled)",
  labelNames: ["feature"],
});

// Register the custom metrics
register.registerMetric(aiRequestLatency);
register.registerMetric(aiRequestCount);
register.registerMetric(aiModelErrorCount);
register.registerMetric(aiCostTotal);
register.registerMetric(aiTokenUsage);
register.registerMetric(aiRateLimitExceeded);
register.registerMetric(aiModelSuccessCount);
register.registerMetric(aiModerationScore);
register.registerMetric(aiEmbeddingDimensions);
register.registerMetric(aiBatchSize);
register.registerMetric(aiServiceAvailability);
register.registerMetric(dsrExportRequests);
register.registerMetric(dsrDeletionRequests);
register.registerMetric(dsrAnonymizationRequests);
register.registerMetric(dsrDataProcessed);
register.registerMetric(modelVersionDeployed);
register.registerMetric(modelDriftDetected);
register.registerMetric(modelHealthScore);
register.registerMetric(featureFlagEnabled);

export const metricsRegister = register;
