import client from 'prom-client';

// Create a Registry which registers the metrics
const register = new client.Registry();

// Add a default label which is added to all metrics
register.setDefaultLabels({
  app: 'events-scheduling-service'
});

// Enable the collection of default metrics
client.collectDefaultMetrics({ register });

// Custom metrics
const httpRequestDuration = new client.Histogram({
  name: 'http_request_duration_seconds',
  help: 'Duration of HTTP requests in seconds',
  labelNames: ['method', 'route', 'status_code'],
  buckets: [0.1, 0.5, 1, 2, 5, 10]
});

const httpRequestTotal = new client.Counter({
  name: 'http_requests_total',
  help: 'Total number of HTTP requests',
  labelNames: ['method', 'route', 'status_code']
});

const activeConnections = new client.Gauge({
  name: 'active_connections',
  help: 'Number of active connections'
});

const databaseQueryDuration = new client.Histogram({
  name: 'database_query_duration_seconds',
  help: 'Duration of database queries in seconds',
  labelNames: ['operation', 'table'],
  buckets: [0.01, 0.05, 0.1, 0.5, 1, 2]
});

const backgroundJobDuration = new client.Histogram({
  name: 'background_job_duration_seconds',
  help: 'Duration of background jobs in seconds',
  labelNames: ['job_type'],
  buckets: [0.1, 0.5, 1, 5, 10, 30]
});

const backgroundJobErrors = new client.Counter({
  name: 'background_job_errors_total',
  help: 'Total number of background job errors',
  labelNames: ['job_type']
});

// Register all metrics
register.registerMetric(httpRequestDuration);
register.registerMetric(httpRequestTotal);
register.registerMetric(activeConnections);
register.registerMetric(databaseQueryDuration);
register.registerMetric(backgroundJobDuration);
register.registerMetric(backgroundJobErrors);

// Export metrics
export {
  register,
  httpRequestDuration,
  httpRequestTotal,
  activeConnections,
  databaseQueryDuration,
  backgroundJobDuration,
  backgroundJobErrors
};

// Middleware to track HTTP requests
export function metricsMiddleware(request: any, reply: any, done: Function) {
  const start = Date.now();
  
  reply.raw.on('finish', () => {
    const duration = (Date.now() - start) / 1000;
    const route = request.routeOptions?.url || request.url || 'unknown';
    
    httpRequestDuration.labels(request.method, route, reply.statusCode.toString()).observe(duration);
    httpRequestTotal.labels(request.method, route, reply.statusCode.toString()).inc();
  });
  
  done();
}