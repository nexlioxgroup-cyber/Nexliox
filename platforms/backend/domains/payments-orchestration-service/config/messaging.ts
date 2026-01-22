/**
 * Messaging configuration
 */
export interface MessagingConfig {
  kafka: {
    brokers: string[];
    clientId: string;
    groupId: string;
    ssl: boolean;
    sasl?: {
      mechanism: 'plain' | 'scram-sha-256' | 'scram-sha-512';
      username: string;
      password: string;
    };
  };
}

/**
 * Get messaging configuration
 * @returns Messaging configuration
 */
export function getMessagingConfig(): MessagingConfig {
  return {
    kafka: {
      brokers: process.env.KAFKA_BROKERS ? process.env.KAFKA_BROKERS.split(',') : ['localhost:9092'],
      clientId: process.env.KAFKA_CLIENT_ID || 'payments-orchestration-service',
      groupId: process.env.KAFKA_GROUP_ID || 'payments-orchestration-group',
      ssl: process.env.KAFKA_SSL === 'true',
      sasl: process.env.KAFKA_SASL_MECHANISM && process.env.KAFKA_SASL_USERNAME && process.env.KAFKA_SASL_PASSWORD ? {
        mechanism: process.env.KAFKA_SASL_MECHANISM as 'plain' | 'scram-sha-256' | 'scram-sha-512',
        username: process.env.KAFKA_SASL_USERNAME,
        password: process.env.KAFKA_SASL_PASSWORD
      } : undefined
    }
  };
}