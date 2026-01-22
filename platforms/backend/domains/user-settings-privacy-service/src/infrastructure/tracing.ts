/**
 * Tracing service for distributed tracing
 */

export class TracingService {
  private traces: Map<string, Trace> = new Map();

  /**
   * Start a new trace
   * @param name The name of the trace
   * @param parentId Optional parent trace ID
   * @param attributes Optional attributes to add to the trace
   * @returns The trace ID
   */
  startTrace(name: string, parentId?: string, attributes?: Record<string, any>): string {
    const traceId = this.generateTraceId();
    const startTime = Date.now();
    
    const trace: Trace = {
      id: traceId,
      name,
      startTime,
      parentId,
      spans: [],
      attributes: attributes || {}
    };
    
    this.traces.set(traceId, trace);
    return traceId;
  }

  /**
   * End a trace
   * @param traceId The trace ID
   * @param attributes Optional attributes to add to the trace
   */
  endTrace(traceId: string, attributes?: Record<string, any>): void {
    const trace = this.traces.get(traceId);
    if (!trace) {
      return;
    }
    
    trace.endTime = Date.now();
    trace.duration = trace.endTime - trace.startTime;
    trace.attributes = attributes;
    
    this.traces.set(traceId, trace);
  }

  /**
   * Start a span within a trace
   * @param traceId The trace ID
   * @param name The name of the span
   * @param attributes Optional attributes to add to the span
   * @returns The span ID
   */
  startSpan(traceId: string, name: string, attributes?: Record<string, any>): string {
    const trace = this.traces.get(traceId);
    if (!trace) {
      throw new Error(`Trace ${traceId} not found`);
    }
    
    const spanId = this.generateSpanId();
    const startTime = Date.now();
    
    const span: Span = {
      id: spanId,
      name,
      startTime,
      traceId,
      attributes: attributes || {}
    };
    
    trace.spans.push(span);
    this.traces.set(traceId, trace);
    
    return spanId;
  }

  /**
   * End a span
   * @param traceId The trace ID
   * @param spanId The span ID
   * @param attributes Optional attributes to add to the span
   */
  endSpan(traceId: string, spanId: string, attributes?: Record<string, any>): void {
    const trace = this.traces.get(traceId);
    if (!trace) {
      return;
    }
    
    const span = trace.spans.find(s => s.id === spanId);
    if (!span) {
      return;
    }
    
    span.endTime = Date.now();
    span.duration = span.endTime - span.startTime;
    span.attributes = attributes;
  }

  /**
   * Get a trace by ID
   * @param traceId The trace ID
   * @returns The trace or undefined if not found
   */
  getTrace(traceId: string): Trace | undefined {
    return this.traces.get(traceId);
  }

  /**
   * Get all traces
   * @returns All traces
   */
  getAllTraces(): Map<string, Trace> {
    return new Map(this.traces);
  }

  /**
   * Get traces within a time range
   * @param startTime Start time in milliseconds
   * @param endTime End time in milliseconds
   * @returns Traces within the time range
   */
  getTracesByTimeRange(startTime: number, endTime: number): Trace[] {
    const result: Trace[] = [];
    
    for (const trace of this.traces.values()) {
      if (trace.startTime >= startTime && trace.startTime <= endTime) {
        result.push(trace);
      }
    }
    
    return result;
  }

  /**
   * Get trace statistics
   * @returns Statistics about traces and spans
   */
  getTraceStats(): { totalTraces: number; totalSpans: number; avgTraceDuration: number; avgSpanDuration: number } {
    let totalTraces = 0;
    let totalSpans = 0;
    let totalTraceDuration = 0;
    let totalSpanDuration = 0;
    
    for (const trace of this.traces.values()) {
      totalTraces++;
      totalSpans += trace.spans.length;
      
      if (trace.duration) {
        totalTraceDuration += trace.duration;
      }
      
      for (const span of trace.spans) {
        if (span.duration) {
          totalSpanDuration += span.duration;
        }
      }
    }
    
    return {
      totalTraces,
      totalSpans,
      avgTraceDuration: totalTraces > 0 ? totalTraceDuration / totalTraces : 0,
      avgSpanDuration: totalSpans > 0 ? totalSpanDuration / totalSpans : 0
    };
  }

  /**
   * Clear all traces
   */
  clearTraces(): void {
    this.traces.clear();
  }

  /**
   * Generate a trace ID
   * @returns A unique trace ID
   */
  private generateTraceId(): string {
    return 'trace_' + Math.random().toString(36).substr(2, 9);
  }

  /**
   * Generate a span ID
   * @returns A unique span ID
   */
  private generateSpanId(): string {
    return 'span_' + Math.random().toString(36).substr(2, 9);
  }
}

interface Trace {
  id: string;
  name: string;
  startTime: number;
  endTime?: number;
  duration?: number;
  parentId?: string;
  spans: Span[];
  attributes?: Record<string, any>;
}

interface Span {
  id: string;
  name: string;
  startTime: number;
  endTime?: number;
  duration?: number;
  traceId: string;
  attributes?: Record<string, any>;
}

// Export a singleton instance
export const tracingService = new TracingService();