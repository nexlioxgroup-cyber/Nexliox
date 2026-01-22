import opentelemetry, { Span, SpanStatusCode } from '@opentelemetry/api';

export { SpanStatusCode } from '@opentelemetry/api';
export { Span } from '@opentelemetry/api';

// Get the tracer
const tracer = opentelemetry.trace.getTracer('video-service');

// Helper function to start a span
export function startSpan(name: string, attributes?: Record<string, string | number | boolean>): Span {
  const span = tracer.startSpan(name);
  if (attributes) {
    span.setAttributes(attributes);
  }
  return span;
}

// Helper function to wrap a function with tracing
export async function withSpan<T>(
  name: string, 
  fn: () => Promise<T>,
  attributes?: Record<string, string | number | boolean>
): Promise<T> {
  const span = startSpan(name, attributes);
  
  try {
    const result = await fn();
    span.setStatus({ code: SpanStatusCode.OK });
    return result;
  } catch (error) {
    span.setStatus({
      code: SpanStatusCode.ERROR,
      message: error instanceof Error ? error.message : 'Unknown error'
    });
    span.recordException(error as Error);
    throw error;
  } finally {
    span.end();
  }
}

// Helper function to add attributes to the current span
export function addSpanAttributes(attributes: Record<string, string | number | boolean>): void {
  const span = opentelemetry.trace.getActiveSpan();
  if (span) {
    span.setAttributes(attributes);
  }
}

// Helper function to record an exception in the current span
export function recordException(error: Error): void {
  const span = opentelemetry.trace.getActiveSpan();
  if (span) {
    span.recordException(error);
    span.setStatus({
      code: SpanStatusCode.ERROR,
      message: error.message
    });
  }
}

// Middleware for tracing HTTP requests
export function tracingMiddleware() {
  return async function(request: any, reply: any) {
    // The OpenTelemetry instrumentation will automatically create spans for HTTP requests
    // We don't need to do anything here
    return;
  };
}

// Function to end the trace when the request is complete
export function endTraceMiddleware() {
  return async function(request: any, reply: any) {
    // The OpenTelemetry instrumentation will automatically end spans
    // We don't need to do anything here
    return;
  };
}

// Export the API for compatibility
export const api = {
  trace: opentelemetry.trace,
  SpanStatusCode: SpanStatusCode,
};