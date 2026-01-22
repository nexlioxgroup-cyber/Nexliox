import { trace, Span, SpanStatusCode, Tracer } from '@opentelemetry/api';
import { NodeTracerProvider } from '@opentelemetry/sdk-trace-node';
import { Resource } from '@opentelemetry/resources';
import { SemanticResourceAttributes } from '@opentelemetry/semantic-conventions';
import { BatchSpanProcessor } from '@opentelemetry/sdk-trace-base';
import { JaegerExporter } from '@opentelemetry/exporter-jaeger';

export class TracingService {
  private tracerProvider: NodeTracerProvider;
  private tracer: Tracer;

  constructor(serviceName: string) {
    // Create a tracer provider
    this.tracerProvider = new NodeTracerProvider({
      resource: new Resource({
        [SemanticResourceAttributes.SERVICE_NAME]: serviceName,
      }),
    });

    // Configure Jaeger exporter
    const jaegerExporter = new JaegerExporter({
      endpoint: process.env.JAEGER_ENDPOINT || 'http://localhost:14268/api/traces',
    });

    // Add span processor
    this.tracerProvider.addSpanProcessor(new BatchSpanProcessor(jaegerExporter as any));

    // Register the tracer provider
    this.tracerProvider.register();

    // Get tracer instance
    this.tracer = trace.getTracer(serviceName);
  }

  /**
   * Start a new span
   */
  startSpan(name: string, options?: any): Span {
    return this.tracer.startSpan(name, options);
  }

  /**
   * Wrap a function with tracing
   */
  async traceFunction<T>(
    spanName: string,
    fn: () => Promise<T>,
    attributes: Record<string, string | number | boolean> = {}
  ): Promise<T> {
    const span = this.startSpan(spanName);
    
    // Add attributes to span
    Object.entries(attributes).forEach(([key, value]) => {
      span.setAttribute(key, value);
    });

    try {
      const result = await fn();
      span.setStatus({ code: SpanStatusCode.OK });
      return result;
    } catch (error) {
      span.setStatus({
        code: SpanStatusCode.ERROR,
        message: error instanceof Error ? error.message : String(error),
      });
      span.recordException(error as any);
      throw error;
    } finally {
      span.end();
    }
  }

  /**
   * Shutdown the tracer provider
   */
  async shutdown(): Promise<void> {
    await this.tracerProvider.shutdown();
  }
}