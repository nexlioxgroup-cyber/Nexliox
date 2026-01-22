import { NodeSDK } from '@opentelemetry/sdk-node';
import { getNodeAutoInstrumentations } from '@opentelemetry/auto-instrumentations-node';
import { PrometheusExporter } from '@opentelemetry/exporter-prometheus';

const sdk = new NodeSDK({
  serviceName: 'help-support-service',
  metricReader: new PrometheusExporter({
    port: 9464,
    endpoint: '/metrics'
  }),
  instrumentations: [getNodeAutoInstrumentations()]
});

sdk.start();