import { otelConfig } from './otel-config';

// Mock implementations for when modules are not available
let NodeSDK: any, getNodeAutoInstrumentations: any, OTLPTraceExporter: any, OTLPMetricExporter: any;
let PeriodicExportingMetricReader: any, Resource: any, SemanticResourceAttributes: any;

try {
  ({ NodeSDK } = require('@opentelemetry/sdk-node'));
  ({ getNodeAutoInstrumentations } = require('@opentelemetry/auto-instrumentations-node'));
  ({ OTLPTraceExporter } = require('@opentelemetry/exporter-trace-otlp-proto'));
  ({ OTLPMetricExporter } = require('@opentelemetry/exporter-metrics-otlp-proto'));
  ({ PeriodicExportingMetricReader } = require('@opentelemetry/sdk-metrics'));
  ({ Resource } = require('@opentelemetry/resources'));
  ({ SemanticResourceAttributes } = require('@opentelemetry/semantic-conventions'));
} catch (e) {
  console.warn('OpenTelemetry modules not available, using mocks');
  NodeSDK = class {};
  getNodeAutoInstrumentations = () => [];
  OTLPTraceExporter = class {};
  OTLPMetricExporter = class {};
  PeriodicExportingMetricReader = class {};
  Resource = class {
    constructor(attrs: any) {
      return attrs;
    }
  };
  SemanticResourceAttributes = {
    SERVICE_NAME: 'service.name',
    SERVICE_VERSION: 'service.version',
    DEPLOYMENT_ENVIRONMENT: 'deployment.environment'
  };
}

// Import tracing functions from the tracing module
import { withSpan, addSpanAttributes, recordException, startSpan, api, SpanStatusCode } from './tracing';

let sdk: typeof NodeSDK | null = null;

export function initializeTracing() {
  if (sdk) {
    console.log('Tracing already initialized');
    return;
  }

  try {
    // Create resource with service information
    const resource = new Resource({
      [SemanticResourceAttributes.SERVICE_NAME]: otelConfig.serviceName,
      [SemanticResourceAttributes.SERVICE_VERSION]: otelConfig.serviceVersion,
      [SemanticResourceAttributes.DEPLOYMENT_ENVIRONMENT]: otelConfig.environment,
    });

    // Create trace exporter
    const traceExporter = new OTLPTraceExporter({
      url: otelConfig.otlpEndpoint,
      headers: otelConfig.otlpHeaders,
    });

    // Create metric exporter
    const metricExporter = new OTLPMetricExporter({
      url: otelConfig.otlpMetricsEndpoint,
      headers: otelConfig.otlpHeaders,
    });

    // Create metric reader
    const metricReader = new PeriodicExportingMetricReader({
      exporter: metricExporter,
      exportIntervalMillis: otelConfig.metrics.exportInterval,
    });

    // Create SDK
    sdk = new NodeSDK({
      resource,
      traceExporter,
      metricReader,
      instrumentations: [
        getNodeAutoInstrumentations({
          '@opentelemetry/instrumentation-http': {
            enabled: otelConfig.instrumentations.http.enabled,
            ignoreIncomingPaths: otelConfig.instrumentations.http.ignoreIncomingPaths,
          },
          '@opentelemetry/instrumentation-pg': {
            enabled: otelConfig.instrumentations.pg.enabled,
          },
          '@opentelemetry/instrumentation-fastify': {
            enabled: otelConfig.instrumentations.fastify.enabled,
          },
        }),
      ],
    });

    // Start the SDK
    sdk.start();

    console.log('OpenTelemetry tracing initialized successfully');
  } catch (error) {
    console.error('Failed to initialize OpenTelemetry tracing:', error);
  }
}

// Function to shutdown the tracing SDK
export async function shutdownTracing() {
  if (sdk) {
    try {
      await sdk.shutdown();
      console.log('OpenTelemetry tracing shutdown successfully');
    } catch (error) {
      console.error('Error shutting down OpenTelemetry tracing:', error);
    }
  }
}

// Re-export the tracing functions
export { withSpan, addSpanAttributes, recordException, startSpan, api, SpanStatusCode };