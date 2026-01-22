import client from 'prom-client';
import { logger } from '@bootstrap/logger';

// Global variables for Prometheus metrics
let metricsCollector: client.Registry | null = null;

// Initialize the metrics collector
export function initializeMetricsCollector(serviceName: string): client.Registry {
  // If already initialized, return the existing registry
  if (metricsCollector) {
    return metricsCollector;
  }

  try {
    // Check if metrics collection is enabled
    const metricsEnabled = process.env.METRICS_ENABLED === 'true';
    if (!metricsEnabled) {
      logger.info('Metrics collection is disabled');
      // Return an empty registry
      metricsCollector = new client.Registry();
      return metricsCollector;
    }

    // Create a new registry
    metricsCollector = new client.Registry();
    
    // Set default labels
    metricsCollector.setDefaultLabels({
      service: serviceName
    });
    
    // Register default metrics
    client.collectDefaultMetrics({ register: metricsCollector });
    
    logger.info({ serviceName }, 'Prometheus metrics collector initialized');
    
    return metricsCollector;
  } catch (error) {
    logger.error({ error }, 'Failed to initialize Prometheus metrics collector');
    // Return an empty registry
    metricsCollector = new client.Registry();
    return metricsCollector;
  }
}

// Get the global metrics collector
export function getMetricsCollector(): client.Registry {
  if (!metricsCollector) {
    throw new Error('Metrics collector not initialized. Call initializeMetricsCollector() first.');
  }
  return metricsCollector;
}

// Get metrics in Prometheus format
export async function getMetrics(): Promise<string> {
  if (!metricsCollector) {
    return '';
  }
  
  return await metricsCollector.metrics();
}

// Common metrics helpers
export function incrementHttpRequestCount(method: string, route: string, statusCode: number): void {
  if (!metricsCollector) return;
  
  const counter = getOrCreateCounter('http_requests_total', 'Total number of HTTP requests', ['method', 'route', 'status_code']);
  counter.inc({ method, route, status_code: statusCode.toString() });
}

export function recordHttpRequestDuration(method: string, route: string, duration: number): void {
  if (!metricsCollector) return;
  
  const histogram = getOrCreateHistogram('http_request_duration_seconds', 'HTTP request duration in seconds', ['method', 'route']);
  histogram.observe({ method, route }, duration);
}

export function incrementDatabaseQueryCount(queryType: string, table: string): void {
  if (!metricsCollector) return;
  
  const counter = getOrCreateCounter('database_queries_total', 'Total number of database queries', ['query_type', 'table']);
  counter.inc({ query_type: queryType, table });
}

export function recordDatabaseQueryDuration(queryType: string, table: string, duration: number): void {
  if (!metricsCollector) return;
  
  const histogram = getOrCreateHistogram('database_query_duration_seconds', 'Database query duration in seconds', ['query_type', 'table']);
  histogram.observe({ query_type: queryType, table }, duration);
}

export function incrementBusinessOperationCount(operation: string): void {
  if (!metricsCollector) return;
  
  const counter = getOrCreateCounter('business_operations_total', 'Total number of business operations', ['operation']);
  counter.inc({ operation });
}

export function recordBusinessOperationDuration(operation: string, duration: number): void {
  if (!metricsCollector) return;
  
  const histogram = getOrCreateHistogram('business_operation_duration_seconds', 'Business operation duration in seconds', ['operation']);
  histogram.observe({ operation }, duration);
}

// Helper function to get or create a counter
function getOrCreateCounter(name: string, help: string, labelNames: string[]): client.Counter {
  if (!metricsCollector) {
    throw new Error('Metrics collector not initialized');
  }
  
  // Check if counter already exists
  const existingCounter = metricsCollector.getSingleMetric(name) as client.Counter | undefined;
  if (existingCounter) {
    return existingCounter;
  }
  
  // Create new counter
  const counter = new client.Counter({
    name,
    help,
    labelNames
  });
  
  metricsCollector.registerMetric(counter);
  return counter;
}

// Helper function to get or create a histogram
function getOrCreateHistogram(name: string, help: string, labelNames: string[]): client.Histogram {
  if (!metricsCollector) {
    throw new Error('Metrics collector not initialized');
  }
  
  // Check if histogram already exists
  const existingHistogram = metricsCollector.getSingleMetric(name) as client.Histogram | undefined;
  if (existingHistogram) {
    return existingHistogram;
  }
  
  // Create new histogram
  const histogram = new client.Histogram({
    name,
    help,
    labelNames,
    buckets: [0.005, 0.01, 0.025, 0.05, 0.1, 0.25, 0.5, 1, 2.5, 5, 10]
  });
  
  metricsCollector.registerMetric(histogram);
  return histogram;
}