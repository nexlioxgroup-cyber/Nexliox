/**
 * Configuration for observability services
 */

export interface ObservabilityConfig {
  tracing: {
    serviceName: string;
    jaegerEndpoint: string;
  };
  metrics: {
    prometheusPort: number;
    prometheusEndpoint: string;
    exportInterval: number;
  };
  logging: {
    logLevel: string;
    lokiHost?: string;
  };
}

export const defaultObservabilityConfig: ObservabilityConfig = {
  tracing: {
    serviceName: process.env.SERVICE_NAME || 'nexliox-service',
    jaegerEndpoint: process.env.JAEGER_ENDPOINT || 'http://localhost:14268/api/traces',
  },
  metrics: {
    prometheusPort: parseInt(process.env.PROMETHEUS_PORT || '9464', 10),
    prometheusEndpoint: process.env.PROMETHEUS_ENDPOINT || '/metrics',
    exportInterval: parseInt(process.env.METRICS_EXPORT_INTERVAL || '10000', 10),
  },
  logging: {
    logLevel: process.env.LOG_LEVEL || 'info',
    lokiHost: process.env.LOKI_HOST,
  },
};

export function getObservabilityConfig(serviceName?: string): ObservabilityConfig {
  return {
    tracing: {
      serviceName: serviceName || defaultObservabilityConfig.tracing.serviceName,
      jaegerEndpoint: defaultObservabilityConfig.tracing.jaegerEndpoint,
    },
    metrics: {
      prometheusPort: defaultObservabilityConfig.metrics.prometheusPort,
      prometheusEndpoint: defaultObservabilityConfig.metrics.prometheusEndpoint,
      exportInterval: defaultObservabilityConfig.metrics.exportInterval,
    },
    logging: {
      logLevel: defaultObservabilityConfig.logging.logLevel,
      lokiHost: defaultObservabilityConfig.logging.lokiHost,
    },
  };
}