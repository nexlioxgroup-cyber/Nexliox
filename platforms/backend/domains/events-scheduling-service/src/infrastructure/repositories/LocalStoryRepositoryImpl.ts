import { Pool, QueryResult } from 'pg';
import { LocalStory, LocalStoryStatus, LocalStoryType } from '../../domain/models/LocalStory';
import { LocalStoryRepository } from '../../domain/repositories/LocalStoryRepository';

/**
 * Local Story Repository Implementation
 * 
 * This repository provides data access operations for local stories using PostgreSQL database.
 * It handles all CRUD operations for local stories, including location-based queries and complex filtering.
 * 
 * Key responsibilities:
 * - Database connection management
 * - SQL query execution
 * - Data mapping between database rows and domain models
 * - Location-based story discovery
 */
export class LocalStoryRepositoryImpl implements LocalStoryRepository {
  /**
   * Constructor
   * @param db - The PostgreSQL database connection pool
   */
  constructor(private db: Pool) {}

  /**
   * Find a local story by its ID
   * 
   * @param id - The unique identifier of the story
   * @returns The story if found, null otherwise
   * 
   * @example
   * ```typescript
   * const story = await localStoryRepository.findById('123e4567-e89b-12d3-a456-426614174000');
   * ```
   */
  async findById(id: string): Promise<LocalStory | null> {
    const query = `
      SELECT id, title, content, story_type, status, latitude, longitude, location_radius_km, tags, author_id, event_id, created_at, updated_at, deleted_at
      FROM local_stories 
      WHERE id = $1 AND deleted_at IS NULL
    `;
    const result: QueryResult = await this.db.query(query, [id]);
    return result.rows.length > 0 ? this.mapRowToStory(result.rows[0]) : null;
  }

  /**
   * Find published local stories by location
   * 
   * @param latitude - The center latitude
   * @param longitude - The center longitude
   * @param radiusInKm - The radius in kilometers
   * @returns Array of stories within the specified radius
   * 
   * @example
   * ```typescript
   * const stories = await localStoryRepository.findByLocation(40.7128, -74.0060, 5);
   * ```
   */
  async findByLocation(latitude: number, longitude: number, radiusInKm: number): Promise<LocalStory[]> {
    // Calculate the bounding box for performance
    const latRange = radiusInKm / 111.0; // Roughly 111km per degree of latitude
    const lonRange = radiusInKm / (111.0 * Math.cos(latitude * Math.PI / 180)); // Adjust for longitude
    
    const query = `
      SELECT id, title, content, story_type, status, latitude, longitude, location_radius_km, tags, author_id, event_id, created_at, updated_at, deleted_at
      FROM local_stories 
      WHERE deleted_at IS NULL
        AND status = $4
        AND latitude IS NOT NULL 
        AND longitude IS NOT NULL
        AND ABS($1 - latitude) <= $5
        AND ABS($2 - longitude) <= $6
        AND (
          6371 * acos(
            cos(radians($1)) * 
            cos(radians(latitude)) * 
            cos(radians(longitude) - radians($2)) + 
            sin(radians($1)) * 
            sin(radians(latitude))
          )
        ) <= $3
      ORDER BY created_at DESC
    `;
    const result: QueryResult = await this.db.query(query, [latitude, longitude, radiusInKm, LocalStoryStatus.PUBLISHED, latRange, lonRange]);
    return result.rows.map((row: any) => this.mapRowToStory(row));
  }

  async findByType(storyType: LocalStoryType): Promise<LocalStory[]> {
    const query = `
      SELECT id, title, content, story_type, status, latitude, longitude, location_radius_km, tags, author_id, event_id, created_at, updated_at, deleted_at
      FROM local_stories 
      WHERE story_type = $1 AND deleted_at IS NULL
      ORDER BY created_at DESC
    `;
    const result: QueryResult = await this.db.query(query, [storyType]);
    return result.rows.map((row: any) => this.mapRowToStory(row));
  }

  async findByStatus(status: LocalStoryStatus): Promise<LocalStory[]> {
    const query = `
      SELECT id, title, content, story_type, status, latitude, longitude, location_radius_km, tags, author_id, event_id, created_at, updated_at, deleted_at
      FROM local_stories 
      WHERE status = $1 AND deleted_at IS NULL
      ORDER BY created_at DESC
    `;
    const result: QueryResult = await this.db.query(query, [status]);
    return result.rows.map((row: any) => this.mapRowToStory(row));
  }

  async findByAuthor(authorId: string): Promise<LocalStory[]> {
    const query = `
      SELECT id, title, content, story_type, status, latitude, longitude, location_radius_km, tags, author_id, event_id, created_at, updated_at, deleted_at
      FROM local_stories 
      WHERE author_id = $1 AND deleted_at IS NULL
      ORDER BY created_at DESC
    `;
    const result: QueryResult = await this.db.query(query, [authorId]);
    return result.rows.map((row: any) => this.mapRowToStory(row));
  }

  async findByTags(tags: string[]): Promise<LocalStory[]> {
    const query = `
      SELECT id, title, content, story_type, status, latitude, longitude, location_radius_km, tags, author_id, event_id, created_at, updated_at, deleted_at
      FROM local_stories 
      WHERE deleted_at IS NULL
        AND status = $2
        AND $1 && tags  -- Check if any tag in the array matches
      ORDER BY created_at DESC
    `;
    const result: QueryResult = await this.db.query(query, [tags, LocalStoryStatus.PUBLISHED]);
    return result.rows.map((row: any) => this.mapRowToStory(row));
  }

  async create(story: Omit<LocalStory, 'id' | 'createdAt' | 'updatedAt'>): Promise<LocalStory> {
    const query = `
      INSERT INTO local_stories (title, content, story_type, status, latitude, longitude, location_radius_km, tags, author_id, event_id)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
      RETURNING id, title, content, story_type, status, latitude, longitude, location_radius_km, tags, author_id, event_id, created_at, updated_at, deleted_at
    `;
    const values = [
      story.title,
      story.content,
      story.storyType,
      story.status,
      story.latitude,
      story.longitude,
      story.locationRadiusKm,
      story.tags,
      story.authorId,
      story.eventId
    ];
    
    const result: QueryResult = await this.db.query(query, values);
    return this.mapRowToStory(result.rows[0]);
  }

  async update(id: string, story: Partial<LocalStory>): Promise<LocalStory> {
    const fields: string[] = [];
    const values: any[] = [];
    let index = 1;

    if (story.title !== undefined) {
      fields.push(`title = $${index++}`);
      values.push(story.title);
    }
    if (story.content !== undefined) {
      fields.push(`content = $${index++}`);
      values.push(story.content);
    }
    if (story.storyType !== undefined) {
      fields.push(`story_type = $${index++}`);
      values.push(story.storyType);
    }
    if (story.status !== undefined) {
      fields.push(`status = $${index++}`);
      values.push(story.status);
    }
    if (story.latitude !== undefined) {
      fields.push(`latitude = $${index++}`);
      values.push(story.latitude);
    }
    if (story.longitude !== undefined) {
      fields.push(`longitude = $${index++}`);
      values.push(story.longitude);
    }
    if (story.locationRadiusKm !== undefined) {
      fields.push(`location_radius_km = $${index++}`);
      values.push(story.locationRadiusKm);
    }
    if (story.tags !== undefined) {
      fields.push(`tags = $${index++}`);
      values.push(story.tags);
    }
    if (story.authorId !== undefined) {
      fields.push(`author_id = $${index++}`);
      values.push(story.authorId);
    }
    if (story.eventId !== undefined) {
      fields.push(`event_id = $${index++}`);
      values.push(story.eventId);
    }
    if (story.deletedAt !== undefined) {
      fields.push(`deleted_at = $${index++}`);
      values.push(story.deletedAt);
    }

    if (fields.length === 0) {
      throw new Error('No fields to update');
    }

    values.push(id);
    const query = `
      UPDATE local_stories 
      SET ${fields.join(', ')}, updated_at = CURRENT_TIMESTAMP
      WHERE id = $${index}
      RETURNING id, title, content, story_type, status, latitude, longitude, location_radius_km, tags, author_id, event_id, created_at, updated_at, deleted_at
    `;

    const result: QueryResult = await this.db.query(query, values);
    if (result.rows.length === 0) {
      throw new Error('Story not found');
    }
    return this.mapRowToStory(result.rows[0]);
  }

  async delete(id: string): Promise<boolean> {
    const query = 'DELETE FROM local_stories WHERE id = $1';
    const result: QueryResult = await this.db.query(query, [id]);
    return result.rowCount! > 0;
  }

  async softDelete(id: string): Promise<LocalStory> {
    const query = `
      UPDATE local_stories 
      SET deleted_at = CURRENT_TIMESTAMP, updated_at = CURRENT_TIMESTAMP
      WHERE id = $1
      RETURNING id, title, content, story_type, status, latitude, longitude, location_radius_km, tags, author_id, event_id, created_at, updated_at, deleted_at
    `;
    const result: QueryResult = await this.db.query(query, [id]);
    if (result.rows.length === 0) {
      throw new Error('Story not found');
    }
    return this.mapRowToStory(result.rows[0]);
  }

  private mapRowToStory(row: any): LocalStory {
    return {
      id: row.id,
      title: row.title,
      content: row.content,
      storyType: row.story_type as LocalStoryType,
      status: row.status as LocalStoryStatus,
      latitude: row.latitude,
      longitude: row.longitude,
      locationRadiusKm: row.location_radius_km,
      tags: row.tags,
      authorId: row.author_id,
      eventId: row.event_id,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      deletedAt: row.deleted_at
    };
  }
}