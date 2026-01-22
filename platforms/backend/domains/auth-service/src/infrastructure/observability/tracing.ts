import * as api from "@opentelemetry/api";

// Get a tracer instance from the global tracer provider
export const tracer = api.trace.getTracer("auth-service");

// Helper function to start a span
export function startSpan(name: string, options?: api.SpanOptions): api.Span {
  return tracer.startSpan(name, options);
}

// Helper function to wrap a function with tracing
export async function withSpan<T>(
  name: string,
  fn: () => Promise<T>,
  options?: api.SpanOptions,
): Promise<T> {
  const span = startSpan(name, options);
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
