// Simple tracing interface without external dependencies

/**
 * Mock Span interface
 */
export interface Span {
  name: string;
  status: { code: number; message?: string };
  attributes: Record<string, any>;
  end(): void;
  setStatus(status: { code: number; message?: string }): void;
  setAttributes(attributes: Record<string, any>): void;
  recordException(error: Error): void;
}

/**
 * Span status codes
 */
export enum SpanStatusCode {
  OK = 0,
  ERROR = 1,
}

/**
 * Mock Tracer interface
 */
export interface Tracer {
  startSpan(name: string): Span;
}

/**
 * Mock active span context
 */
let activeSpan: Span | null = null;

/**
 * Mock tracer implementation
 */
const mockTracer: Tracer = {
  startSpan(name: string): Span {
    const span: Span = {
      name,
      status: { code: SpanStatusCode.OK },
      attributes: {},
      end() {
        // End the span
      },
      setStatus(status) {
        this.status = status;
      },
      setAttributes(attributes) {
        this.attributes = { ...this.attributes, ...attributes };
      },
      recordException(error: Error) {
        this.setStatus({ code: SpanStatusCode.ERROR, message: error.message });
      },
    };
    return span;
  },
};

/**
 * Create a new span
 * @param name - The name of the span
 * @returns The created span
 */
export function createSpan(name: string): Span {
  const span = mockTracer.startSpan(name);
  activeSpan = span;
  return span;
}

/**
 * Execute a function within a span
 * @param name - The name of the span
 * @param fn - The function to execute
 * @returns The result of the function
 */
export async function withSpan<T>(
  name: string,
  fn: () => Promise<T>
): Promise<T> {
  const span = createSpan(name);
  try {
    const result = await fn();
    span.setStatus({ code: SpanStatusCode.OK });
    return result;
  } catch (error) {
    span.setStatus({ code: SpanStatusCode.ERROR, message: String(error) });
    throw error;
  } finally {
    span.end();
    activeSpan = null;
  }
}

/**
 * Add attributes to the current span
 * @param attributes - The attributes to add
 */
export function addSpanAttributes(attributes: Record<string, any>): void {
  if (activeSpan) {
    activeSpan.setAttributes(attributes);
  }
}

/**
 * Record an exception in the current span
 * @param error - The error to record
 */
export function recordException(error: Error): void {
  if (activeSpan) {
    activeSpan.recordException(error);
  }
}

/**
 * Get the current trace ID (mock implementation)
 * @returns A mock trace ID
 */
export function getCurrentTraceId(): string | undefined {
  return activeSpan ? 'mock-trace-id' : undefined;
}

/**
 * Mock API object
 */
export const api = {
  trace: {
    getActiveSpan: () => activeSpan,
  },
  SpanStatusCode,
};

