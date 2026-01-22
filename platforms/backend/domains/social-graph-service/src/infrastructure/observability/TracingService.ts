// Mock tracing service since we don't have the actual dependencies installed
export class TracingService {
  static startSpan(name: string): Span {
    // In a real implementation, this would start an OpenTelemetry span
    console.log(`Span started: ${name}`);
    return new Span(name);
  }
}

class Span {
  constructor(private name: string) {}

  setAttribute(key: string, value: string | number | boolean): void {
    // In a real implementation, this would set a span attribute
    console.log(`Span attribute set: ${key} = ${value}`);
  }

  end(): void {
    // In a real implementation, this would end the span
    console.log(`Span ended: ${this.name}`);
  }
}