import { Reputation, UpdateReputationInput } from '@domain/models/Reputation';

export interface ReputationRepository {
  findByUserId(userId: string): Promise<Reputation | null>;
  update(input: UpdateReputationInput): Promise<Reputation>;
  getTopUsers(limit: number): Promise<Reputation[]>;
  incrementMetric(userId: string, metric: keyof Reputation['metrics']): Promise<Reputation>;
}