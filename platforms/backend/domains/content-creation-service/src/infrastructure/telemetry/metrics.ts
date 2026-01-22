import { metrics } from "@opentelemetry/api";

// Get a meter for our service
const meter = metrics.getMeter("content-creation-service");

// Create counters for our metrics
export const draftCreationCounter = meter.createCounter("drafts_created", {
  description: "Number of drafts created",
});

export const draftDeletionCounter = meter.createCounter("drafts_deleted", {
  description: "Number of drafts deleted",
});

export const templateCreationCounter = meter.createCounter(
  "templates_created",
  {
    description: "Number of templates created",
  },
);

export const templateDeletionCounter = meter.createCounter(
  "templates_deleted",
  {
    description: "Number of templates deleted",
  },
);

export const templateUsageCounter = meter.createCounter("template_usage", {
  description: "Number of times templates are used",
});

export const assetCreationCounter = meter.createCounter("assets_created", {
  description: "Number of assets created",
});

export const assetDeletionCounter = meter.createCounter("assets_deleted", {
  description: "Number of assets deleted",
});

export const assetJobCreationCounter = meter.createCounter(
  "asset_jobs_created",
  {
    description: "Number of asset jobs created",
  },
);

export const assetJobCompletionCounter = meter.createCounter(
  "asset_jobs_completed",
  {
    description: "Number of asset jobs completed",
  },
);

export const httpRequestDuration = meter.createHistogram(
  "http_request_duration_seconds",
  {
    description: "Duration of HTTP requests in seconds",
  },
);

export const httpRequestCounter = meter.createCounter("http_requests_total", {
  description: "Total number of HTTP requests",
});
