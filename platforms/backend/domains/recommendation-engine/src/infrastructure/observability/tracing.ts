// Tracing instrumentation for the recommendation engine
import { trace, Span, SpanKind, SpanStatusCode } from '@opentelemetry/api';

const tracer = trace.getTracer('recommendation-engine');

export function startSpan(name: string, kind: SpanKind = SpanKind.INTERNAL): Span {
  return tracer.startSpan(name, { kind });
}

export function recordException(span: Span, error: any): void {
  span.recordException(error);
  span.setStatus({ code: SpanStatusCode.ERROR, message: error.message });
}

export async function withSpan<T>(
  name: string,
  fn: () => Promise<T>,
  kind: SpanKind = SpanKind.INTERNAL
): Promise<T> {
  const span = startSpan(name, kind);
  try {
    const result = await fn();
    span.setStatus({ code: SpanStatusCode.OK });
    return result;
  } catch (error) {
    recordException(span, error);
    throw error;
  } finally {
    span.end();
  }
}

export function addSpanAttributes(span: Span, attributes: Record<string, string | number | boolean>): void {
  span.setAttributes(attributes);
}