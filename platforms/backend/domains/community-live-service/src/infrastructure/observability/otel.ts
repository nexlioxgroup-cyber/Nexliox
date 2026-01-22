import * as api from "@opentelemetry/api";
import { NodeSDK } from "@opentelemetry/sdk-node";
import { HttpInstrumentation } from "@opentelemetry/instrumentation-http";
import { PgInstrumentation } from "@opentelemetry/instrumentation-pg";
import { FastifyInstrumentation } from "@opentelemetry/instrumentation-fastify";
import { OTLPTraceExporter } from "@opentelemetry/exporter-trace-otlp-http";
import { OTLPMetricExporter } from "@opentelemetry/exporter-metrics-otlp-http";
import { PeriodicExportingMetricReader } from "@opentelemetry/sdk-metrics";
import { otelConfig } from "./otel-config";

let sdk: NodeSDK | null = null;

export function initializeTracing() {
  if (sdk) {
    return;
  }

  // Create OTLP exporter for traces
  const otlpTraceExporter = new OTLPTraceExporter({
    url: otelConfig.otlpEndpoint,
    headers: otelConfig.otlpHeaders,
  });

  // Create OTLP exporter for metrics if enabled
  let metricReader: PeriodicExportingMetricReader | undefined;
  if (otelConfig.metrics.enabled) {
    const otlpMetricExporter = new OTLPMetricExporter({
      url: otelConfig.otlpMetricsEndpoint,
      headers: otelConfig.otlpHeaders,
    });

    metricReader = new PeriodicExportingMetricReader({
      exporter: otlpMetricExporter,
      exportIntervalMillis: otelConfig.metrics.exportInterval,
    });
  }

  // Create instrumentations based on config
  const instrumentations = [];

  if (otelConfig.instrumentations.http.enabled) {
    instrumentations.push(
      new HttpInstrumentation({
        ignoreIncomingRequestHook: (request) => {
          // Ignore health check endpoints
          return otelConfig.instrumentations.http.ignoreIncomingPaths.includes(
            request.url || "",
          );
        },
      }),
    );
  }

  if (otelConfig.instrumentations.pg.enabled) {
    instrumentations.push(new PgInstrumentation());
  }

  if (otelConfig.instrumentations.fastify.enabled) {
    instrumentations.push(new FastifyInstrumentation());
  }

  // Create the SDK
  sdk = new NodeSDK({
    traceExporter: otlpTraceExporter,
    instrumentations: instrumentations,
    metricReader: metricReader,
  });

  // Start the SDK
  sdk.start();

  // Graceful shutdown
  const shutdown = async () => {
    if (sdk) {
      await sdk.shutdown();
      console.log("OpenTelemetry SDK shut down successfully");
    }
  };

  process.on("SIGTERM", shutdown);
  process.on("SIGINT", shutdown);
}

export function getTracer(serviceName: string): api.Tracer {
  return api.trace.getTracer(serviceName);
}

// Helper function to start a span
export function startSpan(name: string, options?: api.SpanOptions): api.Span {
  const tracer = api.trace.getTracer(otelConfig.serviceName);
  return tracer.startSpan(name, options);
}

// Helper function to wrap a function with tracing
export async function withSpan<T>(
  name: string,
  fn: () => Promise<T>,
  options?: api.SpanOptions,
): Promise<T> {
  const tracer = api.trace.getTracer(otelConfig.serviceName);
  const span = tracer.startSpan(name, options);

  try {
    const result = await fn();
    span.setStatus({ code: api.SpanStatusCode.OK });
    return result;
  } catch (error) {
    span.setStatus({
      code: api.SpanStatusCode.ERROR,
      message: error instanceof Error ? error.message : String(error),
    });
    throw error;
  } finally {
    span.end();
  }
}
