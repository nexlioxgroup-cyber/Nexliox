import { metricsService } from '../../src/infrastructure/metrics';
import { tracingService } from '../../src/infrastructure/tracing';

describe('Observability - Integration Tests', () => {
  beforeEach(() => {
    metricsService.reset();
    tracingService.clearTraces();
  });

  describe('Metrics Service', () => {
    it('should track counters with labels', () => {
      metricsService.increment('test_counter', 1, { service: 'user-settings', operation: 'update' });
      metricsService.increment('test_counter', 2, { service: 'user-settings', operation: 'delete' });
      metricsService.increment('test_counter', 1, { service: 'user-settings', operation: 'update' });
      
      expect(metricsService.getMetric('test_counter', { service: 'user-settings', operation: 'update' })).toBe(2);
      expect(metricsService.getMetric('test_counter', { service: 'user-settings', operation: 'delete' })).toBe(2);
    });

    it('should track gauges with labels', () => {
      metricsService.gauge('active_connections', 10, { service: 'user-settings' });
      metricsService.gauge('active_connections', 15, { service: 'user-settings' });
      
      expect(metricsService.getMetric('active_connections', { service: 'user-settings' })).toBe(15);
    });

    it('should track histograms with labels', () => {
      metricsService.histogram('request_duration_ms', 100, { endpoint: '/settings', method: 'GET' });
      metricsService.histogram('request_duration_ms', 150, { endpoint: '/settings', method: 'GET' });
      metricsService.histogram('request_duration_ms', 200, { endpoint: '/settings', method: 'POST' });
      
      const stats = metricsService.getHistogramStats('request_duration_ms', { endpoint: '/settings', method: 'GET' });
      
      expect(stats).toBeDefined();
      expect(stats!.count).toBe(2);
      expect(stats!.sum).toBe(250);
      expect(stats!.avg).toBe(125);
    });

    it('should generate Prometheus metrics', () => {
      metricsService.increment('test_counter', 5, { service: 'user-settings' });
      metricsService.gauge('memory_usage', 1024, { service: 'user-settings' });
      metricsService.histogram('response_time', 50, { endpoint: '/settings' });
      
      const prometheusOutput = metricsService.getPrometheusMetrics();
      
      expect(prometheusOutput).toContain('#test_counter');
      expect(prometheusOutput).toContain('#memory_usage');
      expect(prometheusOutput).toContain('#response_time_count');
      expect(prometheusOutput).toContain('#response_time_sum');
      expect(prometheusOutput).toContain('#response_time_avg');
    });
  });

  describe('Tracing Service', () => {
    it('should create and manage traces with attributes', () => {
      const traceId = tracingService.startTrace('user_settings_update', undefined, { 
        user_id: 'user-123', 
        service: 'user-settings' 
      });
      
      const spanId = tracingService.startSpan(traceId, 'database_query', { 
        query_type: 'UPDATE',
        table: 'user_settings'
      });
      
      tracingService.endSpan(traceId, spanId, { success: true, rows_affected: 1 });
      tracingService.endTrace(traceId, { status: 'success' });
      
      const trace = tracingService.getTrace(traceId);
      
      expect(trace).toBeDefined();
      expect(trace!.name).toBe('user_settings_update');
      expect(trace!.attributes).toEqual({ user_id: 'user-123', service: 'user-settings' });
      expect(trace!.spans).toHaveLength(1);
      expect(trace!.spans[0].name).toBe('database_query');
      expect(trace!.spans[0].attributes).toEqual({ query_type: 'UPDATE', table: 'user_settings', success: true, rows_affected: 1 });
    });

    it('should get traces by time range', () => {
      const startTime = Date.now();
      
      const traceId1 = tracingService.startTrace('trace_1');
      tracingService.endTrace(traceId1);
      
      const traceId2 = tracingService.startTrace('trace_2');
      tracingService.endTrace(traceId2);
      
      const endTime = Date.now();
      
      const traces = tracingService.getTracesByTimeRange(startTime, endTime);
      
      expect(traces).toHaveLength(2);
      expect(traces.map(t => t.name)).toEqual(['trace_1', 'trace_2']);
    });

    it('should calculate trace statistics', () => {
      // Create a trace with spans
      const traceId = tracingService.startTrace('test_trace');
      const span1Id = tracingService.startSpan(traceId, 'span_1');
      const span2Id = tracingService.startSpan(traceId, 'span_2');
      
      // Simulate some processing time
      tracingService.endSpan(traceId, span1Id, { duration: 100 });
      tracingService.endSpan(traceId, span2Id, { duration: 200 });
      tracingService.endTrace(traceId, { duration: 300 });
      
      const stats = tracingService.getTraceStats();
      
      expect(stats.totalTraces).toBe(1);
      expect(stats.totalSpans).toBe(2);
      expect(stats.avgTraceDuration).toBe(300);
      expect(stats.avgSpanDuration).toBe(150);
    });
  });

  describe('Metrics and Tracing Integration', () => {
    it('should work together to provide comprehensive observability', () => {
      // Start a trace
      const traceId = tracingService.startTrace('dsr_process_export');
      
      // Track some metrics during the operation
      metricsService.increment('dsr.export.requests', 1);
      metricsService.histogram('dsr.export.processing_time', 150);
      
      // Add spans to the trace
      const dbSpanId = tracingService.startSpan(traceId, 'database_lookup');
      tracingService.endSpan(traceId, dbSpanId, { records_found: 1 });
      
      const exportSpanId = tracingService.startSpan(traceId, 'package_export');
      tracingService.endSpan(traceId, exportSpanId, { file_size: 1024 });
      
      tracingService.endTrace(traceId, { status: 'completed' });
      
      // Verify both systems captured the data
      const trace = tracingService.getTrace(traceId);
      const exportRequests = metricsService.getMetric('dsr.export.requests');
      const processingStats = metricsService.getHistogramStats('dsr.export.processing_time');
      
      expect(trace).toBeDefined();
      expect(trace!.spans).toHaveLength(2);
      expect(exportRequests).toBe(1);
      expect(processingStats).toBeDefined();
      expect(processingStats!.count).toBe(1);
      expect(processingStats!.sum).toBe(150);
    });
  });
});