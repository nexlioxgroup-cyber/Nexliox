import { NodeSDK } from "@opentelemetry/sdk-node";
import { PrometheusExporter } from "@opentelemetry/exporter-prometheus";
import { DiagConsoleLogger, DiagLogLevel, diag } from "@opentelemetry/api";

// For troubleshooting, set the log level to DiagLogLevel.DEBUG
diag.setLogger(new DiagConsoleLogger(), DiagLogLevel.INFO);

const prometheusExporter = new PrometheusExporter({
  port: 9464,
  endpoint: "/metrics",
});

const sdk = new NodeSDK({
  metricReaders: [prometheusExporter],
  // Use basic instrumentations since auto-instrumentations-node is not available
  instrumentations: [],
});

sdk.start();

process.on("SIGTERM", () => {
  sdk
    .shutdown()
    .then(() => console.log("Tracing terminated"))
    .catch((error) => console.log("Error terminating tracing", error))
    .finally(() => process.exit(0));
});

export { sdk };

// Span and Tracer classes for manual instrumentation
import { trace, Span as OtelSpan } from "@opentelemetry/api";

export class Tracer {
  static startSpan(
    name: string,
    attributes: Record<string, string | number | boolean> = {},
  ): Span {
    const tracer = trace.getTracer("creator-studio-analytics-service");
    const otelSpan = tracer.startSpan(name);

    // Set attributes
    Object.entries(attributes).forEach(([key, value]) => {
      otelSpan.setAttribute(key, value);
    });

    return new Span(otelSpan);
  }
}

export class Span {
  constructor(private otelSpan: OtelSpan) {}

  setAttribute(key: string, value: string | number | boolean): void {
    this.otelSpan.setAttribute(key, value);
  }

  recordException(error: Error): void {
    this.otelSpan.recordException(error);
  }

  end(): void {
    this.otelSpan.end();
  }
}

// Helper function to get current trace context
export function getTraceContext(): { traceId: string; spanId: string } {
  const activeSpan = trace.getActiveSpan();
  if (activeSpan) {
    const context = activeSpan.spanContext();
    return {
      traceId: context.traceId,
      spanId: context.spanId,
    };
  }

  return {
    traceId: "unknown",
    spanId: "unknown",
  };
}
