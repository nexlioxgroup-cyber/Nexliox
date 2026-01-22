import { env } from "process";

// OpenTelemetry configuration
export const otelConfig = {
  // Service information
  serviceName: "community-live-service",
  serviceVersion: "1.0.0",

  // Environment
  environment: process.env.NEXLIOX_ENV || "development",

  // OTLP exporter configuration
  otlpEndpoint:
    process.env.OTEL_EXPORTER_OTLP_ENDPOINT ||
    "http://localhost:4318/v1/traces",
  otlpMetricsEndpoint:
    process.env.OTEL_EXPORTER_OTLP_METRICS_ENDPOINT ||
    "http://localhost:4318/v1/metrics",
  otlpHeaders: {
    "x-honeycomb-team": process.env.HONEYCOMB_API_KEY || "",
  },

  // Sampling configuration
  samplingRate: parseFloat(process.env.OTEL_SAMPLING_RATE || "1.0"), // 1.0 = 100% sampling

  // Instrumentation configuration
  instrumentations: {
    http: {
      enabled: true,
      ignoreIncomingPaths: ["/health", "/metrics"],
    },
    pg: {
      enabled: true,
    },
    fastify: {
      enabled: true,
    },
  },

  // Metrics configuration
  metrics: {
    enabled: true,
    exportInterval: parseInt(
      process.env.OTEL_METRICS_EXPORT_INTERVAL || "10000",
    ), // 10 seconds
  },
};
