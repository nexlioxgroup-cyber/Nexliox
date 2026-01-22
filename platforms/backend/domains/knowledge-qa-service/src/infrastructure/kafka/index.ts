import { Kafka, Producer, Consumer, Admin, SASLOptions } from 'kafkajs';
import { logger } from '@bootstrap/logger';

let kafka: Kafka | null = null;
let producer: Producer | null = null;
let consumer: Consumer | null = null;
let admin: Admin | null = null;

export interface KafkaConfig {
  brokers: string[];
  clientId: string;
  groupId: string;
  username?: string;
  password?: string;
  ssl: boolean;
  saslMechanism: 'plain' | 'scram-sha-256' | 'scram-sha-512';
  connectionTimeout: number;
  requestTimeout: number;
  retryAttempts: number;
  retryInitialTime: number;
}

export async function initializeKafka(config?: Partial<KafkaConfig>): Promise<void> {
  // Default configuration
  const defaultConfig: KafkaConfig = {
    brokers: (process.env.NEXLIOX_KNOWLEDGE_QA_KAFKA_BROKERS || 'localhost:9092').split(','),
    clientId: process.env.NEXLIOX_KNOWLEDGE_QA_KAFKA_CLIENT_ID || 'knowledge-qa-service',
    groupId: process.env.NEXLIOX_KNOWLEDGE_QA_KAFKA_GROUP_ID || 'knowledge-qa-service-group',
    username: process.env.NEXLIOX_KNOWLEDGE_QA_KAFKA_USERNAME,
    password: process.env.NEXLIOX_KNOWLEDGE_QA_KAFKA_PASSWORD,
    ssl: process.env.NEXLIOX_KNOWLEDGE_QA_KAFKA_SSL === 'true',
    saslMechanism: (process.env.NEXLIOX_KNOWLEDGE_QA_KAFKA_SASL_MECHANISM as KafkaConfig['saslMechanism']) || 'plain',
    connectionTimeout: parseInt(process.env.NEXLIOX_KNOWLEDGE_QA_KAFKA_CONNECTION_TIMEOUT || '1000', 10),
    requestTimeout: parseInt(process.env.NEXLIOX_KNOWLEDGE_QA_KAFKA_REQUEST_TIMEOUT || '30000', 10),
    retryAttempts: parseInt(process.env.NEXLIOX_KNOWLEDGE_QA_KAFKA_RETRY_ATTEMPTS || '5', 10),
    retryInitialTime: parseInt(process.env.NEXLIOX_KNOWLEDGE_QA_KAFKA_RETRY_INITIAL_TIME || '100', 10)
  };

  // Merge provided config with defaults
  const finalConfig: KafkaConfig = { ...defaultConfig, ...config };

  // Log configuration (without sensitive data)
  logger.info({
    brokers: finalConfig.brokers,
    clientId: finalConfig.clientId,
    groupId: finalConfig.groupId,
    ssl: finalConfig.ssl,
    saslMechanism: finalConfig.saslMechanism,
    connectionTimeout: finalConfig.connectionTimeout,
    requestTimeout: finalConfig.requestTimeout,
    retryAttempts: finalConfig.retryAttempts
  }, 'Initializing Kafka connection');

  // Prepare SASL configuration if credentials are provided
  let sasl: SASLOptions | undefined;
  if (finalConfig.username && finalConfig.password) {
    sasl = {
      mechanism: finalConfig.saslMechanism,
      username: finalConfig.username,
      password: finalConfig.password
    };
  }

  kafka = new Kafka({
    clientId: finalConfig.clientId,
    brokers: finalConfig.brokers,
    ssl: finalConfig.ssl,
    sasl,
    connectionTimeout: finalConfig.connectionTimeout,
    requestTimeout: finalConfig.requestTimeout,
    retry: {
      initialRetryTime: finalConfig.retryInitialTime,
      retries: finalConfig.retryAttempts
    }
  });

  // Create producer
  producer = kafka.producer();
  await producer.connect();
  logger.info('Kafka producer connected');

  // Create consumer
  consumer = kafka.consumer({ groupId: finalConfig.groupId });
  await consumer.connect();
  logger.info('Kafka consumer connected');

  // Create admin client
  admin = kafka.admin();
  await admin.connect();
  logger.info('Kafka admin client connected');
}

export function getKafkaProducer(): Producer {
  if (!producer) {
    throw new Error('Kafka producer not initialized. Call initializeKafka() first.');
  }
  return producer;
}

export function getKafkaConsumer(): Consumer {
  if (!consumer) {
    throw new Error('Kafka consumer not initialized. Call initializeKafka() first.');
  }
  return consumer;
}

export function getKafkaAdmin(): Admin {
  if (!admin) {
    throw new Error('Kafka admin not initialized. Call initializeKafka() first.');
  }
  return admin;
}

export async function sendEvent(topic: string, message: any): Promise<void> {
  if (!producer) {
    throw new Error('Kafka producer not initialized. Call initializeKafka() first.');
  }

  await producer.send({
    topic,
    messages: [
      {
        value: JSON.stringify(message),
        timestamp: Date.now().toString()
      }
    ]
  });

  logger.info(`Event sent to topic ${topic}: ${JSON.stringify(message)}`);
}