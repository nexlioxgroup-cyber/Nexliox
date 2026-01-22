import { NodeSDK } from '@opentelemetry/sdk-node';
import { getNodeAutoInstrumentations } from '@opentelemetry/auto-instrumentations-node';
import { Config } from './config';

let sdk: NodeSDK | null = null;

export function initializeTelemetry(config: Config): void {
  if (!config.otelCollectorUrl) {
    console.log('OTEL collector URL not provided, skipping telemetry initialization');
    return;
  }

  try {
    sdk = new NodeSDK({
      instrumentations: [getNodeAutoInstrumentations()],
    });

    sdk.start();
    console.log('Telemetry initialized');
  } catch (error: any) {
    console.error('Failed to initialize telemetry:', error.message || error);
  }
}

export function shutdownTelemetry(): Promise<void> {
  if (sdk) {
    return sdk.shutdown();
  }
  return Promise.resolve();
}