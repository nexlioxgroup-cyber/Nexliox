import client from 'prom-client';

/**
 * E-Commerce Service Metrics
 */

// Create a Registry which registers the metrics
export const register = new client.Registry();

// Add a default label which is added to all metrics
register.setDefaultLabels({
  app: 'ecommerce-service'
});

// Enable the collection of default metrics
client.collectDefaultMetrics({ register });

// Custom metrics
export const httpRequestDuration = new client.Histogram({
  name: 'http_request_duration_seconds',
  help: 'Duration of HTTP requests in seconds',
  labelNames: ['method', 'route', 'status_code'],
  buckets: [0.1, 0.5, 1, 2, 5, 10]
});

export const httpRequestTotal = new client.Counter({
  name: 'http_requests_total',
  help: 'Total number of HTTP requests',
  labelNames: ['method', 'route', 'status_code']
});

export const databaseQueryDuration = new client.Histogram({
  name: 'database_query_duration_seconds',
  help: 'Duration of database queries in seconds',
  labelNames: ['query_type', 'table'],
  buckets: [0.01, 0.05, 0.1, 0.5, 1, 2]
});

export const businessOperationDuration = new client.Histogram({
  name: 'business_operation_duration_seconds',
  help: 'Duration of business operations in seconds',
  labelNames: ['operation_type'],
  buckets: [0.1, 0.5, 1, 2, 5, 10]
});

export const inventoryLocksCreated = new client.Counter({
  name: 'inventory_locks_created_total',
  help: 'Total number of inventory locks created',
  labelNames: ['product_id']
});

export const ordersCreated = new client.Counter({
  name: 'orders_created_total',
  help: 'Total number of orders created',
  labelNames: ['status']
});

export const disputesCreated = new client.Counter({
  name: 'disputes_created_total',
  help: 'Total number of disputes created',
  labelNames: ['type']
});

// Register all metrics
register.registerMetric(httpRequestDuration);
register.registerMetric(httpRequestTotal);
register.registerMetric(databaseQueryDuration);
register.registerMetric(businessOperationDuration);
register.registerMetric(inventoryLocksCreated);
register.registerMetric(ordersCreated);
register.registerMetric(disputesCreated);