import { Pool } from 'pg';
import { Topic, CreateTopicInput, UpdateTopicInput } from '@domain/models/Topic';
import { TopicRepository } from '@domain/repositories/TopicRepository';
import { getDatabasePool } from '@infrastructure/database';

export class PostgresTopicRepository implements TopicRepository {
  private pool: Pool;

  constructor() {
    this.pool = getDatabasePool();
  }

  async create(input: CreateTopicInput): Promise<Topic> {
    const query = `
      INSERT INTO topics (id, name, description, followers_count, created_at, updated_at)
      VALUES (gen_random_uuid(), $1, $2, 0, NOW(), NOW())
      RETURNING *;
    `;

    const values = [
      input.name,
      input.description
    ];

    const result = await this.pool.query(query, values);
    return this.mapRowToTopic(result.rows[0]);
  }

  async findById(id: string): Promise<Topic | null> {
    const query = 'SELECT * FROM topics WHERE id = $1;';
    const result = await this.pool.query(query, [id]);
    
    if (result.rows.length === 0) {
      return null;
    }
    
    return this.mapRowToTopic(result.rows[0]);
  }

  async findByName(name: string): Promise<Topic | null> {
    const query = 'SELECT * FROM topics WHERE name = $1;';
    const result = await this.pool.query(query, [name]);
    
    if (result.rows.length === 0) {
      return null;
    }
    
    return this.mapRowToTopic(result.rows[0]);
  }

  async findAll(limit: number, offset: number): Promise<Topic[]> {
    const query = 'SELECT * FROM topics ORDER BY followers_count DESC LIMIT $1 OFFSET $2;';
    const result = await this.pool.query(query, [limit, offset]);
    return result.rows.map(row => this.mapRowToTopic(row));
  }

  async update(input: UpdateTopicInput): Promise<Topic> {
    const fields: string[] = [];
    const values: any[] = [];
    let index = 1;

    if (input.name !== undefined) {
      fields.push(`name = $${index++}`);
      values.push(input.name);
    }

    if (input.description !== undefined) {
      fields.push(`description = $${index++}`);
      values.push(input.description);
    }

    if (input.followersCount !== undefined) {
      fields.push(`followers_count = $${index++}`);
      values.push(input.followersCount);
    }

    values.push(input.id);

    const query = `
      UPDATE topics 
      SET ${fields.join(', ')}, updated_at = NOW()
      WHERE id = $${index}
      RETURNING *;
    `;

    const result = await this.pool.query(query, values);
    
    if (result.rows.length === 0) {
      throw new Error(`Topic with id ${input.id} not found`);
    }
    
    return this.mapRowToTopic(result.rows[0]);
  }

  async delete(id: string): Promise<boolean> {
    const query = 'DELETE FROM topics WHERE id = $1 RETURNING id;';
    const result = await this.pool.query(query, [id]);
    return result.rows.length > 0;
  }

  async incrementFollowers(topicId: string): Promise<number> {
    const query = `
      UPDATE topics 
      SET followers_count = followers_count + 1, updated_at = NOW()
      WHERE id = $1
      RETURNING followers_count;
    `;
    
    const result = await this.pool.query(query, [topicId]);
    
    if (result.rows.length === 0) {
      throw new Error(`Topic with id ${topicId} not found`);
    }
    
    return result.rows[0].followers_count;
  }

  async decrementFollowers(topicId: string): Promise<number> {
    const query = `
      UPDATE topics 
      SET followers_count = GREATEST(0, followers_count - 1), updated_at = NOW()
      WHERE id = $1
      RETURNING followers_count;
    `;
    
    const result = await this.pool.query(query, [topicId]);
    
    if (result.rows.length === 0) {
      throw new Error(`Topic with id ${topicId} not found`);
    }
    
    return result.rows[0].followers_count;
  }

  private mapRowToTopic(row: { 
    id: string; 
    name: string; 
    description: string; 
    followers_count: number;
    created_at: Date; 
    updated_at: Date 
  }): Topic {
    return {
      id: row.id,
      name: row.name,
      description: row.description,
      followersCount: row.followers_count,
      createdAt: row.created_at,
      updatedAt: row.updated_at
    };
  }
}