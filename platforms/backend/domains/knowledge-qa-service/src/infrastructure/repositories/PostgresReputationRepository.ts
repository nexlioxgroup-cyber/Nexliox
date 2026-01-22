import { Pool } from 'pg';
import { Reputation, UpdateReputationInput } from '@domain/models/Reputation';
import { ReputationRepository } from '@domain/repositories/ReputationRepository';
import { getDatabasePool } from '@infrastructure/database';

export class PostgresReputationRepository implements ReputationRepository {
  private pool: Pool;

  constructor() {
    this.pool = getDatabasePool();
  }

  async findByUserId(userId: string): Promise<Reputation | null> {
    const query = 'SELECT * FROM reputations WHERE user_id = $1;';
    const result = await this.pool.query(query, [userId]);
    
    if (result.rows.length === 0) {
      // If no reputation record exists, create a default one
      return null;
    }
    
    return this.mapRowToReputation(result.rows[0]);
  }

  async update(input: UpdateReputationInput): Promise<Reputation> {
    // First try to update existing record
    const updateQuery = `
      UPDATE reputations 
      SET score = score + $1, 
          metrics = jsonb_set(metrics, '{${input.metric}}', (COALESCE((metrics->>'${input.metric}')::integer, 0) + $2)::text::jsonb),
          updated_at = NOW()
      WHERE user_id = $3
      RETURNING *;
    `;
    
    const updateValues = [input.scoreDelta, input.delta, input.userId];
    const updateResult = await this.pool.query(updateQuery, updateValues);
    
    if (updateResult.rows.length > 0) {
      return this.mapRowToReputation(updateResult.rows[0]);
    }
    
    // If no record exists, create a new one
    const defaultMetrics = {
      questionsAsked: 0,
      answersGiven: 0,
      answersAccepted: 0,
      upvotesReceived: 0,
      downvotesReceived: 0,
      bestAnswers: 0
    };
    
    // Set the specific metric being updated
    defaultMetrics[input.metric] = input.delta;
    
    const insertQuery = `
      INSERT INTO reputations (user_id, score, metrics, created_at, updated_at)
      VALUES ($1, $2, $3, NOW(), NOW())
      RETURNING *;
    `;
    
    const insertValues = [input.userId, input.scoreDelta, JSON.stringify(defaultMetrics)];
    const insertResult = await this.pool.query(insertQuery, insertValues);
    
    return this.mapRowToReputation(insertResult.rows[0]);
  }

  async getTopUsers(limit: number): Promise<Reputation[]> {
    const query = 'SELECT * FROM reputations ORDER BY score DESC LIMIT $1;';
    const result = await this.pool.query(query, [limit]);
    return result.rows.map(row => this.mapRowToReputation(row));
  }

  async incrementMetric(userId: string, metric: keyof Reputation['metrics']): Promise<Reputation> {
    // Try to update existing record
    const updateQuery = `
      UPDATE reputations 
      SET metrics = jsonb_set(metrics, '{${metric}}', (COALESCE((metrics->>'${metric}')::integer, 0) + 1)::text::jsonb),
          score = score + CASE 
            WHEN '${metric}' = 'questionsAsked' THEN 1
            WHEN '${metric}' = 'answersGiven' THEN 2
            WHEN '${metric}' = 'answersAccepted' THEN 5
            WHEN '${metric}' = 'upvotesReceived' THEN 1
            WHEN '${metric}' = 'bestAnswers' THEN 10
            WHEN '${metric}' = 'downvotesReceived' THEN -2
            ELSE 0
          END,
          updated_at = NOW()
      WHERE user_id = $1
      RETURNING *;
    `;
    
    const updateResult = await this.pool.query(updateQuery, [userId]);
    
    if (updateResult.rows.length > 0) {
      return this.mapRowToReputation(updateResult.rows[0]);
    }
    
    // If no record exists, create a new one
    const defaultMetrics = {
      questionsAsked: 0,
      answersGiven: 0,
      answersAccepted: 0,
      upvotesReceived: 0,
      downvotesReceived: 0,
      bestAnswers: 0
    };
    
    // Set the specific metric being incremented
    defaultMetrics[metric] = 1;
    
    // Calculate initial score based on metric
    let initialScore = 0;
    switch (metric) {
      case 'questionsAsked': initialScore = 1; break;
      case 'answersGiven': initialScore = 2; break;
      case 'answersAccepted': initialScore = 5; break;
      case 'upvotesReceived': initialScore = 1; break;
      case 'bestAnswers': initialScore = 10; break;
      case 'downvotesReceived': initialScore = -2; break;
    }
    
    const insertQuery = `
      INSERT INTO reputations (user_id, score, metrics, created_at, updated_at)
      VALUES ($1, $2, $3, NOW(), NOW())
      RETURNING *;
    `;
    
    const insertValues = [userId, initialScore, JSON.stringify(defaultMetrics)];
    const insertResult = await this.pool.query(insertQuery, insertValues);
    
    return this.mapRowToReputation(insertResult.rows[0]);
  }

  private mapRowToReputation(row: { 
    id: string; 
    user_id: string; 
    reputation_score: number; 
    questions_asked: number; 
    answers_given: number; 
    answers_accepted: number; 
    upvotes_received: number; 
    downvotes_received: number; 
    best_answers: number; 
    created_at: Date; 
    updated_at: Date 
  }): Reputation {
    return {
      userId: row.user_id,
      score: row.reputation_score,
      metrics: {
        questionsAsked: row.questions_asked,
        answersGiven: row.answers_given,
        answersAccepted: row.answers_accepted,
        upvotesReceived: row.upvotes_received,
        downvotesReceived: row.downvotes_received,
        bestAnswers: row.best_answers
      },
      createdAt: row.created_at,
      updatedAt: row.updated_at
    };
  }
}