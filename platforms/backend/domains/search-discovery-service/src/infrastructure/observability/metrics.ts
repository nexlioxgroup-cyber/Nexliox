import { MeterProvider } from '@opentelemetry/sdk-metrics';
import { Resource } from '@opentelemetry/resources';
import { SemanticResourceAttributes } from '@opentelemetry/semantic-conventions';
import { metrics } from '@opentelemetry/api';

// Create a MeterProvider and register it as the global meter provider
const meterProvider = new MeterProvider({
  resource: new Resource({
    [SemanticResourceAttributes.SERVICE_NAME]: 'search-discovery-service',
    [SemanticResourceAttributes.SERVICE_VERSION]: '1.0.0',
  }),
});

// Register the meter provider globally
metrics.setGlobalMeterProvider(meterProvider);

// Create a meter for our service
const meter = metrics.getMeter('search-discovery-meter');

// Define metrics
export const searchQps = meter.createCounter('search.qps', {
  description: 'Search queries per second',
});

export const searchLatency = meter.createHistogram('search.latency', {
  description: 'Search latency in milliseconds',
  unit: 'ms',
});

export const indexLag = meter.createHistogram('index.lag', {
  description: 'Indexing lag in seconds',
  unit: 's',
});

export const indexFailures = meter.createCounter('index.failures', {
  description: 'Indexing failures count',
});

export const autocompleteHitRate = meter.createHistogram('autocomplete.hit_rate', {
  description: 'Autocomplete hit rate percentage',
  unit: '%',
});

export const trendingTopicsCount = meter.createUpDownCounter('trending.topics_count', {
  description: 'Number of trending topics',
});

export const semanticDrift = meter.createHistogram('semantic.drift', {
  description: 'Semantic embedding drift measurement',
  unit: 'score',
});

// Export the meter provider for graceful shutdown
export { meterProvider };