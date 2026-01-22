import { Pool } from 'pg';
import { Question, CreateQuestionInput, UpdateQuestionInput } from '@domain/models/Question';
import { QuestionRepository } from '@domain/repositories/QuestionRepository';
import { getDatabasePool } from '@infrastructure/database';
import { incrementDatabaseQueryCount, recordDatabaseQueryDuration } from '@observability/metrics';

export class PostgresQuestionRepository implements QuestionRepository {
  private pool: Pool;

  constructor() {
    this.pool = getDatabasePool();
  }

  async create(input: CreateQuestionInput): Promise<Question> {
    const startTime = Date.now();
    
    try {
      const query = `
        INSERT INTO questions (id, title, body, topics, status, author_id, created_at, updated_at)
        VALUES (gen_random_uuid(), $1, $2, $3, $4, $5, NOW(), NOW())
        RETURNING *;
      `;

      const values = [
        input.title,
        input.body,
        JSON.stringify(input.topics),
        'published',
        input.authorId
      ];

      const result = await this.pool.query(query, values);
      
      // Record metrics
      const duration = (Date.now() - startTime) / 1000;
      incrementDatabaseQueryCount('INSERT', 'questions');
      recordDatabaseQueryDuration('INSERT', 'questions', duration);
      
      return this.mapRowToQuestion(result.rows[0]);
    } catch (error) {
      // Record error metrics
      incrementDatabaseQueryCount('INSERT.error', 'questions');
      throw error;
    }
  }

  async findById(id: string): Promise<Question | null> {
    const startTime = Date.now();
    
    try {
      const query = 'SELECT * FROM questions WHERE id = $1;';
      const result = await this.pool.query(query, [id]);
      
      // Record metrics
      const duration = (Date.now() - startTime) / 1000;
      incrementDatabaseQueryCount('SELECT', 'questions');
      recordDatabaseQueryDuration('SELECT', 'questions', duration);
      
      if (result.rows.length === 0) {
        return null;
      }
      
      return this.mapRowToQuestion(result.rows[0]);
    } catch (error) {
      // Record error metrics
      incrementDatabaseQueryCount('SELECT.error', 'questions');
      throw error;
    }
  }

  async findByAuthorId(authorId: string): Promise<Question[]> {
    const query = 'SELECT * FROM questions WHERE author_id = $1 ORDER BY created_at DESC;';
    const result = await this.pool.query(query, [authorId]);
    return result.rows.map(row => this.mapRowToQuestion(row));
  }

  async findByTopicId(topicId: string): Promise<Question[]> {
    const query = 'SELECT * FROM questions WHERE $1 = ANY(topics) ORDER BY created_at DESC;';
    const result = await this.pool.query(query, [topicId]);
    return result.rows.map(row => this.mapRowToQuestion(row));
  }

  async update(input: UpdateQuestionInput): Promise<Question> {
    const fields: string[] = [];
    const values: any[] = [];
    let index = 1;

    if (input.title !== undefined) {
      fields.push(`title = $${index++}`);
      values.push(input.title);
    }

    if (input.body !== undefined) {
      fields.push(`body = $${index++}`);
      values.push(input.body);
    }

    if (input.topics !== undefined) {
      fields.push(`topics = $${index++}`);
      values.push(JSON.stringify(input.topics));
    }

    if (input.status !== undefined) {
      fields.push(`status = $${index++}`);
      values.push(input.status);
    }

    values.push(input.id);

    const query = `
      UPDATE questions 
      SET ${fields.join(', ')}, updated_at = NOW()
      WHERE id = $${index}
      RETURNING *;
    `;

    const result = await this.pool.query(query, values);
    
    if (result.rows.length === 0) {
      throw new Error(`Question with id ${input.id} not found`);
    }
    
    return this.mapRowToQuestion(result.rows[0]);
  }

  async delete(id: string): Promise<boolean> {
    const query = 'DELETE FROM questions WHERE id = $1 RETURNING id;';
    const result = await this.pool.query(query, [id]);
    return result.rows.length > 0;
  }

  async search(query: string, limit: number, offset: number): Promise<Question[]> {
    const sql = `
      SELECT * FROM questions 
      WHERE to_tsvector('english', title || ' ' || body) @@ plainto_tsquery('english', $1)
      ORDER BY ts_rank(to_tsvector('english', title || ' ' || body), plainto_tsquery('english', $1)) DESC
      LIMIT $2 OFFSET $3;
    `;

    const result = await this.pool.query(sql, [query, limit, offset]);
    return result.rows.map(row => this.mapRowToQuestion(row));
  }

  private mapRowToQuestion(row: { 
    id: string; 
    author_id: string; 
    topics: string; 
    title: string; 
    body: string; 
    status: string;
    created_at: Date; 
    updated_at: Date 
  }): Question {
    return {
      id: row.id,
      authorId: row.author_id,
      topics: JSON.parse(row.topics),
      title: row.title,
      body: row.body,
      status: row.status as 'draft' | 'published' | 'archived',
      createdAt: row.created_at,
      updatedAt: row.updated_at
    };
  }
}