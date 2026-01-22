// Simple tracing utility for request tracking
import { randomUUID } from "crypto";
import * as api from "@opentelemetry/api";

// Get a tracer instance from the global tracer provider
export const tracer = api.trace.getTracer("community-live-service");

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

// Middleware for tracing HTTP requests
export function tracingMiddleware() {
  return async function (request: any, reply: any) {
    // The OpenTelemetry instrumentation will automatically trace HTTP requests
    // This middleware is kept for compatibility but doesn't need to do anything
    return;
  };
}

// Function to end the trace when the request is complete
export function endTraceMiddleware() {
  return async function (request: any, reply: any) {
    // The OpenTelemetry instrumentation will automatically end traces
    // This middleware is kept for compatibility but doesn't need to do anything
    return;
  };
}

export interface TraceContext {
  traceId: string;
  spanId: string;
  parentId?: string;
  name: string;
  startTime: number;
  endTime?: number;
  attributes?: Record<string, any>;
}

export class Tracer {
  private static instance: Tracer;
  private traces: Map<string, TraceContext> = new Map();

  private constructor() {}

  static getInstance(): Tracer {
    if (!Tracer.instance) {
      Tracer.instance = new Tracer();
    }
    return Tracer.instance;
  }

  startSpan(name: string, parentId?: string): TraceContext {
    const traceId = parentId ? this.getTraceId(parentId) : randomUUID();
    const spanId = randomUUID();

    const span: TraceContext = {
      traceId,
      spanId,
      parentId,
      name,
      startTime: Date.now(),
    };

    this.traces.set(spanId, span);
    return span;
  }

  endSpan(spanId: string, attributes?: Record<string, any>): void {
    const span = this.traces.get(spanId);
    if (span) {
      span.endTime = Date.now();
      span.attributes = attributes;
      this.traces.set(spanId, span);
    }
  }

  getTrace(traceId: string): TraceContext[] {
    const trace: TraceContext[] = [];
    for (const span of this.traces.values()) {
      if (span.traceId === traceId) {
        trace.push(span);
      }
    }
    return trace;
  }

  private getTraceId(spanId: string): string {
    const span = this.traces.get(spanId);
    return span ? span.traceId : randomUUID();
  }
}
