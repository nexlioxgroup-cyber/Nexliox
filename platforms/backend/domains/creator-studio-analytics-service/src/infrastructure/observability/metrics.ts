import client from "prom-client";

// Create a Registry instance
const register = new client.Registry();

// Collect default metrics
client.collectDefaultMetrics({ register });

// HTTP metrics
export const httpRequestDuration = new client.Histogram({
  name: "http_request_duration_seconds",
  help: "Duration of HTTP requests in seconds",
  labelNames: ["method", "route", "status_code"],
  buckets: [0.01, 0.05, 0.1, 0.5, 1, 5, 10],
});

export const httpRequestsTotal = new client.Counter({
  name: "http_requests_total",
  help: "Total number of HTTP requests",
  labelNames: ["method", "route", "status_code"],
});

export const httpRequestSize = new client.Summary({
  name: "http_request_size_bytes",
  help: "Size of HTTP requests in bytes",
  labelNames: ["method", "route"],
});

export const httpResponseSize = new client.Summary({
  name: "http_response_size_bytes",
  help: "Size of HTTP responses in bytes",
  labelNames: ["method", "route"],
});

// Business metrics
export const creatorDashboardQueryLatency = new client.Histogram({
  name: "creator_dashboard_query_latency_seconds",
  help: "Latency of creator dashboard queries in seconds",
  labelNames: ["creator_id"],
  buckets: [0.01, 0.05, 0.1, 0.5, 1, 5],
});

export const creatorAnalyticsIngestTotal = new client.Counter({
  name: "creator_analytics_ingest_total",
  help: "Total number of creator analytics events ingested",
  labelNames: ["event_type", "creator_id"],
});

export const creatorPayoutProcessingTime = new client.Histogram({
  name: "creator_payout_processing_time_seconds",
  help: "Processing time for creator payouts in seconds",
  labelNames: ["creator_id", "status"],
  buckets: [0.1, 0.5, 1, 5, 10, 30],
});

export const creatorScheduleExecutionTotal = new client.Counter({
  name: "creator_schedule_execution_total",
  help: "Total number of scheduled content executions",
  labelNames: ["creator_id", "status"],
});

export const creatorScheduleExecutionSuccessTotal = new client.Counter({
  name: "creator_schedule_execution_success_total",
  help: "Total number of successful scheduled content executions",
  labelNames: ["creator_id"],
});

// System metrics
export const processCPUSecondsTotal = new client.Gauge({
  name: "process_cpu_seconds_total",
  help: "Total user and system CPU time spent in seconds",
});

export const processResidentMemoryBytes = new client.Gauge({
  name: "process_resident_memory_bytes",
  help: "Resident memory size in bytes",
});

export const nodejsHeapSizeTotalBytes = new client.Gauge({
  name: "nodejs_heap_size_total_bytes",
  help: "Process heap size from Node.js in bytes",
});

export const nodejsHeapSizeUsedBytes = new client.Gauge({
  name: "nodejs_heap_size_used_bytes",
  help: "Process heap size used from Node.js in bytes",
});

export const nodejsExternalMemoryBytes = new client.Gauge({
  name: "nodejs_external_memory_bytes",
  help: "Node.js external memory in bytes",
});

// Register all metrics only if they haven't been registered already
try {
  register.registerMetric(httpRequestDuration);
} catch (e) {
  // Metric already registered
}

try {
  register.registerMetric(httpRequestsTotal);
} catch (e) {
  // Metric already registered
}

try {
  register.registerMetric(httpRequestSize);
} catch (e) {
  // Metric already registered
}

try {
  register.registerMetric(httpResponseSize);
} catch (e) {
  // Metric already registered
}

try {
  register.registerMetric(creatorDashboardQueryLatency);
} catch (e) {
  // Metric already registered
}

try {
  register.registerMetric(creatorAnalyticsIngestTotal);
} catch (e) {
  // Metric already registered
}

try {
  register.registerMetric(creatorPayoutProcessingTime);
} catch (e) {
  // Metric already registered
}

try {
  register.registerMetric(creatorScheduleExecutionTotal);
} catch (e) {
  // Metric already registered
}

try {
  register.registerMetric(creatorScheduleExecutionSuccessTotal);
} catch (e) {
  // Metric already registered
}

try {
  register.registerMetric(processCPUSecondsTotal);
} catch (e) {
  // Metric already registered
}

try {
  register.registerMetric(processResidentMemoryBytes);
} catch (e) {
  // Metric already registered
}

try {
  register.registerMetric(nodejsHeapSizeTotalBytes);
} catch (e) {
  // Metric already registered
}

try {
  register.registerMetric(nodejsHeapSizeUsedBytes);
} catch (e) {
  // Metric already registered
}

try {
  register.registerMetric(nodejsExternalMemoryBytes);
} catch (e) {
  // Metric already registered
}

export { register };

// Helper class for metrics
export class Metrics {
  static incrementCounter(
    name: string,
    labels: Record<string, string | number> = {},
  ): void {
    const metric = register.getSingleMetric(name);
    if (metric && metric instanceof client.Counter) {
      metric.inc(labels);
    }
  }

  static observeHistogram(
    name: string,
    value: number,
    labels: Record<string, string | number> = {},
  ): void {
    const metric = register.getSingleMetric(name);
    if (metric && metric instanceof client.Histogram) {
      metric.observe(labels, value);
    }
  }

  static setGauge(
    name: string,
    value: number,
    labels: Record<string, string | number> = {},
  ): void {
    const metric = register.getSingleMetric(name);
    if (metric && metric instanceof client.Gauge) {
      metric.set(labels, value);
    }
  }
}
