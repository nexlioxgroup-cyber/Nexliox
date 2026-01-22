import { Reputation, UpdateReputationInput } from '@domain/models/Reputation';
import { ReputationRepository } from '@domain/repositories/ReputationRepository';

export class ReputationService {
  constructor(private reputationRepository: ReputationRepository) {}

  async getReputationByUserId(userId: string): Promise<Reputation | null> {
    return await this.reputationRepository.findByUserId(userId);
  }

  async updateReputation(input: UpdateReputationInput): Promise<Reputation> {
    // Validate input
    if (!input.userId) {
      throw new Error('User ID is required');
    }

    if (!input.metric) {
      throw new Error('Metric is required');
    }

    return await this.reputationRepository.update(input);
  }

  async getTopUsers(limit: number = 10): Promise<Reputation[]> {
    return await this.reputationRepository.getTopUsers(limit);
  }

  async incrementMetric(userId: string, metric: keyof Reputation['metrics']): Promise<Reputation> {
    return await this.reputationRepository.incrementMetric(userId, metric);
  }

  async calculateReputationScore(reputation: Reputation): Promise<number> {
    // Calculate reputation score based on various metrics
    // This is a simplified example - in a real system, this would be more complex
    const {
      questionsAsked,
      answersGiven,
      answersAccepted,
      upvotesReceived,
      downvotesReceived,
      bestAnswers
    } = reputation.metrics;

    // Weighted scoring system
    const score = 
      (questionsAsked * 1) +
      (answersGiven * 2) +
      (answersAccepted * 5) +
      (upvotesReceived * 1) +
      (bestAnswers * 10) -
      (downvotesReceived * 2);

    return Math.max(0, score); // Ensure non-negative score
  }

  async isExpert(reputation: Reputation): Promise<boolean> {
    // Determine if user is an expert based on their reputation
    // This is a simplified example - in a real system, this would be more complex
    const score = await this.calculateReputationScore(reputation);
    return score >= 1000; // Threshold for expert status
  }
}