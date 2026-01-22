import { Kafka, logLevel } from 'kafkajs';

export class KafkaService {
  private kafka: Kafka;
  private producer: any;

  constructor(brokers: string[]) {
    this.kafka = new Kafka({ brokers, logLevel: logLevel.NOTHING });
    this.producer = this.kafka.producer();
  }

  async connect(): Promise<void> {
    await this.producer.connect();
  }

  async disconnect(): Promise<void> {
    try { await this.producer.disconnect(); } catch (err) { /* ignore */ }
  }

  async publish(topic: string, message: string): Promise<void> {
    try {
      await this.producer.send({ topic, messages: [{ value: message }] });
    } catch (err) {
      console.warn('Kafka publish failed', err);
    }
  }
}

export const createKafkaService = (brokersCsv: string | undefined) => {
  if (!brokersCsv) return undefined;
  const brokers = brokersCsv.split(',').map(s => s.trim()).filter(Boolean);
  if (brokers.length === 0) return undefined;
  const svc = new KafkaService(brokers);
  svc.connect().catch(err => console.warn('Failed to connect Kafka producer', err));
  return svc;
};
