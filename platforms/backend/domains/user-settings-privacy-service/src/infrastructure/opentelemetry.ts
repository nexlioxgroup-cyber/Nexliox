import { NodeSDK } from '@opentelemetry/sdk-node';
import { getNodeAutoInstrumentations } from '@opentelemetry/auto-instrumentations-node';

export function initOpenTelemetry(serviceName = 'user-settings-privacy-service') {
  try {
    const collectorUrl = process.env.OTEL_COLLECTOR_URL;
    if (!collectorUrl) return;
    const sdk = new NodeSDK({
      serviceName,
      instrumentations: [getNodeAutoInstrumentations()],
      traceExporter: undefined
    });
    sdk.start().catch(err => console.warn('Failed to start OpenTelemetry SDK', err));
    console.log('OpenTelemetry initialized');
  } catch (err) {
    console.warn('OpenTelemetry initialization failed', err);
  }
}
