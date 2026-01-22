/**
 * Example of how to integrate observability services into a Nexliox service
 */

import { ObservabilityService } from './ObservabilityService';
import { SpanStatusCode } from '@opentelemetry/api';

// Initialize observability service for this service
const observabilityService = new ObservabilityService('user-profile-service');

// Get individual services
const tracingService = observabilityService.getTracingService();
const metricsService = observabilityService.getMetricsService();
const loggingService = observabilityService.getLoggingService();

// Create metrics
const httpRequestCounter = metricsService.createCounter('http', 'http_requests_total', {
  description: 'Total number of HTTP requests'
});

const httpResponseTimeHistogram = metricsService.createHistogram('http', 'http_response_time_seconds', {
  description: 'HTTP response times'
});

// Example of tracing a function
async function getUserProfile(userId: string) {
  return await tracingService.traceFunction(
    'get-user-profile',
    async () => {
      // Simulate some work
      await new Promise(resolve => setTimeout(resolve, Math.random() * 100));
      
      // Log the operation
      loggingService.info('Retrieved user profile', { userId });
      
      // Record metrics
      httpRequestCounter.add(1, { method: 'GET', path: '/users/:id' });
      
      return { id: userId, name: 'John Doe' };
    },
    { userId }
  );
}

// Example of manual span creation
async function updateUserProfile(userId: string, updates: any) {
  const span = tracingService.startSpan('update-user-profile');
  
  try {
    span.setAttribute('user.id', userId);
    span.setAttribute('updates.count', Object.keys(updates).length);
    
    // Simulate some work
    await new Promise(resolve => setTimeout(resolve, Math.random() * 200));
    
    // Log the operation
    loggingService.info('Updated user profile', { userId, updates });
    
    // Record metrics
    httpRequestCounter.add(1, { method: 'PUT', path: '/users/:id' });
    
    span.setStatus({ code: SpanStatusCode.OK });
    return { success: true };
  } catch (error) {
    span.setStatus({
      code: SpanStatusCode.ERROR,
      message: error instanceof Error ? error.message : String(error)
    });
    span.recordException(error as any);
    loggingService.error('Failed to update user profile', { 
      userId, 
      error: error instanceof Error ? error.message : String(error) 
    });
    throw error;
  } finally {
    span.end();
  }
}

// Example of creating an observable gauge
metricsService.createObservableGauge('system', 'active_users', () => {
  // In a real implementation, this would return the actual count
  return Math.floor(Math.random() * 1000);
}, {
  description: 'Number of active users'
});

// Graceful shutdown
process.on('SIGTERM', async () => {
  console.log('Shutting down observability services...');
  await observabilityService.shutdown();
  process.exit(0);
});