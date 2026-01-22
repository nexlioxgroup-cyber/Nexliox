import * as api from '@opentelemetry/api';
import { NodeSDK } from '@opentelemetry/sdk-node';
import { W3CTraceContextPropagator } from '@opentelemetry/core';
import { OTLPTraceExporter } from '@opentelemetry/exporter-trace-otlp-http';
import { FastifyInstrumentation } from '@opentelemetry/instrumentation-fastify';
import { PgInstrumentation } from '@opentelemetry/instrumentation-pg';
import { RedisInstrumentation } from '@opentelemetry/instrumentation-redis-4';
import { KafkaJsInstrumentation } from '@opentelemetry/instrumentation-kafkajs';
import { logger } from '@bootstrap/logger';

// Global variables for OpenTelemetry
let sdk: NodeSDK | null = null;
let tracer: api.Tracer | null = null;

// Initialize OpenTelemetry SDK
export function initializeTracer(serviceName: string): api.Tracer {
  // If already initialized, return the existing tracer
  if (tracer) {
    return tracer;
  }

  try {
    // Check if tracing is enabled
    const tracingEnabled = process.env.TRACING_ENABLED === 'true';
    if (!tracingEnabled) {
      logger.info('Tracing is disabled');
      // Return a mock tracer that does nothing
      return api.trace.getTracer('disabled-tracer');
    }

    // Get OTLP endpoint from environment variables
    const otlpEndpoint = process.env.OTLP_ENDPOINT || 'http://localhost:4318/v1/traces';
    
    // Create OTLP exporter
    const exporter = new OTLPTraceExporter({
      url: otlpEndpoint,
      headers: {
        // Add any required headers here
      }
    });

    // Create and start the SDK
    sdk = new NodeSDK({
      traceExporter: exporter,
      instrumentations: [
        new FastifyInstrumentation(),
        new PgInstrumentation(),
        new RedisInstrumentation(),
        new KafkaJsInstrumentation()
      ],
      serviceName: serviceName,
      textMapPropagator: new W3CTraceContextPropagator()
    });

    // Start the SDK
    sdk.start();
    
    // Get the tracer
    tracer = api.trace.getTracer(serviceName);
    
    logger.info({ serviceName, otlpEndpoint }, 'OpenTelemetry tracer initialized');
    
    // Handle shutdown gracefully
    process.on('SIGTERM', () => {
      sdk?.shutdown()
        .then(() => logger.info('OpenTelemetry SDK shut down successfully'))
        .catch((error) => logger.error({ error }, 'Error shutting down OpenTelemetry SDK'));
    });
    
    return tracer;
  } catch (error) {
    logger.error({ error }, 'Failed to initialize OpenTelemetry tracer, falling back to mock implementation');
    // Return a mock tracer that does nothing
    return api.trace.getTracer('mock-tracer');
  }
}

// Get the global tracer
export function getTracer(): api.Tracer {
  if (!tracer) {
    throw new Error('Tracer not initialized. Call initializeTracer() first.');
  }
  return tracer;
}

// Create a span and automatically end it when the function completes
export async function trace<T>(
  name: string, 
  fn: () => Promise<T>, 
  attributes: Record<string, any> = {}
): Promise<T> {
  // If tracer is not initialized, just execute the function
  if (!tracer) {
    return await fn();
  }
  
  const span = tracer.startSpan(name, { attributes });
  
  try {
    // Set the span as the active span
    return await api.context.with(api.trace.setSpan(api.context.active(), span), async () => {
      const result = await fn();
      span.setStatus({ code: api.SpanStatusCode.OK });
      return result;
    });
  } catch (error) {
    span.setStatus({ 
      code: api.SpanStatusCode.ERROR,
      message: (error as Error).message 
    });
    span.setAttribute('error', true);
    span.setAttribute('error.message', (error as Error).message);
    throw error;
  } finally {
    span.end();
  }
}