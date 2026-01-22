import { Pool } from 'pg';
import { Answer, CreateAnswerInput, UpdateAnswerInput, VoteInput } from '@domain/models/Answer';
import { AnswerRepository } from '@domain/repositories/AnswerRepository';
import { getDatabasePool } from '@infrastructure/database';

export class PostgresAnswerRepository implements AnswerRepository {
  private pool: Pool;

  constructor() {
    this.pool = getDatabasePool();
  }

  async create(input: CreateAnswerInput): Promise<Answer> {
    const query = `
      INSERT INTO answers (id, question_id, author_id, body, score, is_accepted, version, parent_answer_id, content_format, created_at, updated_at)
      VALUES (gen_random_uuid(), $1, $2, $3, 0, false, $4, $5, $6, NOW(), NOW())
      RETURNING *;
    `;

    const values = [
      input.questionId,
      input.authorId,
      input.body,
      input.version || 1,
      input.parentAnswerId || null,
      input.contentFormat || 'standard'
    ];

    const result = await this.pool.query(query, values);
    return this.mapRowToAnswer(result.rows[0]);
  }

  async findById(id: string): Promise<Answer | null> {
    const query = 'SELECT * FROM answers WHERE id = $1;';
    const result = await this.pool.query(query, [id]);
    
    if (result.rows.length === 0) {
      return null;
    }
    
    return this.mapRowToAnswer(result.rows[0]);
  }

  async findByQuestionId(questionId: string): Promise<Answer[]> {
    const query = 'SELECT * FROM answers WHERE question_id = $1 ORDER BY score DESC, created_at ASC;';
    const result = await this.pool.query(query, [questionId]);
    return result.rows.map(row => this.mapRowToAnswer(row));
  }

  async findByAuthorId(authorId: string): Promise<Answer[]> {
    const query = 'SELECT * FROM answers WHERE author_id = $1 ORDER BY created_at DESC;';
    const result = await this.pool.query(query, [authorId]);
    return result.rows.map(row => this.mapRowToAnswer(row));
  }

  async update(input: UpdateAnswerInput): Promise<Answer> {
    const fields: string[] = [];
    const values: any[] = [];
    let index = 1;

    if (input.body !== undefined) {
      fields.push(`body = $${index++}`);
      values.push(input.body);
    }

    if (input.isAccepted !== undefined) {
      fields.push(`is_accepted = $${index++}`);
      values.push(input.isAccepted);
    }
    
    if (input.version !== undefined) {
      fields.push(`version = $${index++}`);
      values.push(input.version);
    }
    
    if (input.parentAnswerId !== undefined) {
      fields.push(`parent_answer_id = $${index++}`);
      values.push(input.parentAnswerId);
    }
    
    if (input.contentFormat !== undefined) {
      fields.push(`content_format = $${index++}`);
      values.push(input.contentFormat);
    }

    values.push(input.id);

    const query = `
      UPDATE answers 
      SET ${fields.join(', ')}, updated_at = NOW()
      WHERE id = $${index}
      RETURNING *;
    `;

    const result = await this.pool.query(query, values);
    
    if (result.rows.length === 0) {
      throw new Error(`Answer with id ${input.id} not found`);
    }
    
    return this.mapRowToAnswer(result.rows[0]);
  }

  async delete(id: string): Promise<boolean> {
    const query = 'DELETE FROM answers WHERE id = $1 RETURNING id;';
    const result = await this.pool.query(query, [id]);
    return result.rows.length > 0;
  }

  async vote(input: VoteInput): Promise<number> {
    // First, check if the user has already voted on this answer
    const checkQuery = `
      SELECT id FROM answer_votes 
      WHERE answer_id = $1 AND user_id = $2;
    `;
    
    const checkResult = await this.pool.query(checkQuery, [input.answerId, input.userId]);
    
    if (checkResult.rows.length > 0) {
      // User has already voted, update the vote
      const updateQuery = `
        UPDATE answer_votes 
        SET vote_value = $1, updated_at = NOW()
        WHERE answer_id = $2 AND user_id = $3
        RETURNING id;
      `;
      
      await this.pool.query(updateQuery, [input.value, input.answerId, input.userId]);
    } else {
      // User hasn't voted yet, insert a new vote
      const insertQuery = `
        INSERT INTO answer_votes (id, answer_id, user_id, vote_value, created_at, updated_at)
        VALUES (gen_random_uuid(), $1, $2, $3, NOW(), NOW());
      `;
      
      await this.pool.query(insertQuery, [input.answerId, input.userId, input.value]);
    }
    
    // Update the answer score
    const scoreQuery = `
      UPDATE answers 
      SET score = (
        SELECT COALESCE(SUM(vote_value), 0) 
        FROM answer_votes 
        WHERE answer_id = $1
      )
      WHERE id = $1
      RETURNING score;
    `;
    
    const scoreResult = await this.pool.query(scoreQuery, [input.answerId]);
    
    if (scoreResult.rows.length === 0) {
      throw new Error(`Answer with id ${input.answerId} not found`);
    }
    
    return scoreResult.rows[0].score;
  }

  async getScore(answerId: string): Promise<number> {
    const query = 'SELECT score FROM answers WHERE id = $1;';
    const result = await this.pool.query(query, [answerId]);
    
    if (result.rows.length === 0) {
      throw new Error(`Answer with id ${answerId} not found`);
    }
    
    return result.rows[0].score;
  }

  private mapRowToAnswer(row: { 
    id: string; 
    question_id: string; 
    author_id: string; 
    body: string; 
    score: number; 
    is_accepted: boolean; 
    version: number;
    parent_answer_id: string | null;
    content_format: string;
    created_at: Date; 
    updated_at: Date 
  }): Answer {
    return {
      id: row.id,
      questionId: row.question_id,
      authorId: row.author_id,
      body: row.body,
      score: row.score,
      isAccepted: row.is_accepted,
      version: row.version,
      parentAnswerId: row.parent_answer_id || undefined,
      contentFormat: row.content_format,
      createdAt: row.created_at,
      updatedAt: row.updated_at
    };
  }
}