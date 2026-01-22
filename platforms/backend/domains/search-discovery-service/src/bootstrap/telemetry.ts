import { NodeSDK } from '@opentelemetry/sdk-node';
import { getNodeAutoInstrumentations } from '@opentelemetry/auto-instrumentations-node';
import { Resource } from '@opentelemetry/resources';
import { SemanticResourceAttributes } from '@opentelemetry/semantic-conventions';
import { meterProvider } from '@infrastructure/observability/metrics';

export function initializeTelemetry() {
  const sdk = new NodeSDK({
    resource: new Resource({
      [SemanticResourceAttributes.SERVICE_NAME]: 'search-discovery',
      [SemanticResourceAttributes.SERVICE_VERSION]: '1.0.0',
    }),
    instrumentations: [getNodeAutoInstrumentations()],
  });
  
  sdk.start();
  
  // Graceful shutdown
  process.on('SIGTERM', () => {
    sdk.shutdown()
      .then(() => {
        console.log('Telemetry shutdown completed');
        // Shutdown metrics provider
        return meterProvider.shutdown();
      })
      .then(() => console.log('Metrics provider shutdown completed'))
      .catch((error) => console.error('Error shutting down telemetry', error));
  });
  
  process.on('SIGINT', () => {
    sdk.shutdown()
      .then(() => {
        console.log('Telemetry shutdown completed');
        // Shutdown metrics provider
        return meterProvider.shutdown();
      })
      .then(() => console.log('Metrics provider shutdown completed'))
      .catch((error) => console.error('Error shutting down telemetry', error));
  });
}