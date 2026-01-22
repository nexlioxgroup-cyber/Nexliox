import { Pool, QueryResult } from 'pg';
import { CollaborativeContent } from '../models';
import { config } from '../config';
import { logger } from '../utils/logger';

export class CollaborativeContentRepository {
  private pool: Pool;

  constructor() {
    this.pool = new Pool({
      connectionString: config.DATABASE_URL,
      ssl: config.DATABASE_SSL ? { rejectUnauthorized: false } : false,
    });

    // Test the connection
    this.pool.on('connect', () => {
      logger.info('Connected to PostgreSQL database');
    });

    this.pool.on('error', (err) => {
      logger.error('Database connection error', err);
    });
  }

  async createCollaborativeContent(collabData: Omit<CollaborativeContent, 'id' | 'createdAt' | 'updatedAt'>): Promise<CollaborativeContent> {
    const { 
      baseContentId, 
      contributors, 
      versionHistory, 
      currentVersion, 
      conflictResolution, 
      lastModifiedBy 
    } = collabData;
    
    const query = `
      INSERT INTO collaborative_contents (
        base_content_id, 
        contributors, 
        version_history, 
        current_version, 
        conflict_resolution, 
        last_modified_by, 
        created_at, 
        updated_at
      )
      VALUES ($1, $2, $3, $4, $5, $6, NOW(), NOW())
      RETURNING 
        id, 
        base_content_id, 
        contributors, 
        version_history, 
        current_version, 
        conflict_resolution, 
        last_modified_by, 
        created_at, 
        updated_at
    `;
    
    try {
      const result: QueryResult = await this.pool.query(query, [
        baseContentId, 
        contributors, 
        JSON.stringify(versionHistory), 
        currentVersion, 
        JSON.stringify(conflictResolution), 
        lastModifiedBy
      ]);
      
      const collabContent = result.rows[0];
      return {
        id: collabContent.id,
        baseContentId: collabContent.base_content_id,
        contributors: collabContent.contributors,
        versionHistory: collabContent.version_history,
        currentVersion: collabContent.current_version,
        conflictResolution: collabContent.conflict_resolution,
        lastModifiedBy: collabContent.last_modified_by,
        createdAt: collabContent.created_at,
        updatedAt: collabContent.updated_at,
      };
    } catch (error) {
      logger.error('Error creating collaborative content', { error, baseContentId });
      throw error;
    }
  }

  async findCollaborativeContentByBaseContentId(baseContentId: string): Promise<CollaborativeContent | null> {
    const query = `
      SELECT 
        id, 
        base_content_id, 
        contributors, 
        version_history, 
        current_version, 
        conflict_resolution, 
        last_modified_by, 
        created_at, 
        updated_at
      FROM collaborative_contents
      WHERE base_content_id = $1
    `;
    
    try {
      const result: QueryResult = await this.pool.query(query, [baseContentId]);
      
      if (result.rows.length === 0) {
        return null;
      }
      
      const collabContent = result.rows[0];
      return {
        id: collabContent.id,
        baseContentId: collabContent.base_content_id,
        contributors: collabContent.contributors,
        versionHistory: collabContent.version_history,
        currentVersion: collabContent.current_version,
        conflictResolution: collabContent.conflict_resolution,
        lastModifiedBy: collabContent.last_modified_by,
        createdAt: collabContent.created_at,
        updatedAt: collabContent.updated_at,
      };
    } catch (error) {
      logger.error('Error finding collaborative content by base content ID', { error, baseContentId });
      throw error;
    }
  }

  async findCollaborativeContentById(id: string): Promise<CollaborativeContent | null> {
    const query = `
      SELECT 
        id, 
        base_content_id, 
        contributors, 
        version_history, 
        current_version, 
        conflict_resolution, 
        last_modified_by, 
        created_at, 
        updated_at
      FROM collaborative_contents
      WHERE id = $1
    `;
    
    try {
      const result: QueryResult = await this.pool.query(query, [id]);
      
      if (result.rows.length === 0) {
        return null;
      }
      
      const collabContent = result.rows[0];
      return {
        id: collabContent.id,
        baseContentId: collabContent.base_content_id,
        contributors: collabContent.contributors,
        versionHistory: collabContent.version_history,
        currentVersion: collabContent.current_version,
        conflictResolution: collabContent.conflict_resolution,
        lastModifiedBy: collabContent.last_modified_by,
        createdAt: collabContent.created_at,
        updatedAt: collabContent.updated_at,
      };
    } catch (error) {
      logger.error('Error finding collaborative content by ID', { error, id });
      throw error;
    }
  }

  async updateCollaborativeContent(id: string, updateData: Partial<CollaborativeContent>): Promise<CollaborativeContent | null> {
    const { 
      contributors, 
      versionHistory, 
      currentVersion, 
      conflictResolution, 
      lastModifiedBy 
    } = updateData;
    
    // Build dynamic query based on provided fields
    const fields: string[] = [];
    const values: any[] = [];
    let paramIndex = 2; // $1 is for the ID
    
    if (contributors !== undefined) {
      fields.push(`contributors = $${paramIndex}`);
      values.push(contributors);
      paramIndex++;
    }
    
    if (versionHistory !== undefined) {
      fields.push(`version_history = $${paramIndex}`);
      values.push(JSON.stringify(versionHistory));
      paramIndex++;
    }
    
    if (currentVersion !== undefined) {
      fields.push(`current_version = $${paramIndex}`);
      values.push(currentVersion);
      paramIndex++;
    }
    
    if (conflictResolution !== undefined) {
      fields.push(`conflict_resolution = $${paramIndex}`);
      values.push(JSON.stringify(conflictResolution));
      paramIndex++;
    }
    
    if (lastModifiedBy !== undefined) {
      fields.push(`last_modified_by = $${paramIndex}`);
      values.push(lastModifiedBy);
      paramIndex++;
    }
    
    // Always update updated_at
    fields.push(`updated_at = NOW()`);
    
    if (fields.length === 1) { // Only updated_at was updated
      return await this.findCollaborativeContentById(id);
    }
    
    const query = `
      UPDATE collaborative_contents
      SET ${fields.join(', ')}
      WHERE id = $1
      RETURNING 
        id, 
        base_content_id, 
        contributors, 
        version_history, 
        current_version, 
        conflict_resolution, 
        last_modified_by, 
        created_at, 
        updated_at
    `;
    
    try {
      values.unshift(id); // Add ID as first parameter
      const result: QueryResult = await this.pool.query(query, values);
      
      if (result.rows.length === 0) {
        return null;
      }
      
      const collabContent = result.rows[0];
      return {
        id: collabContent.id,
        baseContentId: collabContent.base_content_id,
        contributors: collabContent.contributors,
        versionHistory: collabContent.version_history,
        currentVersion: collabContent.current_version,
        conflictResolution: collabContent.conflict_resolution,
        lastModifiedBy: collabContent.last_modified_by,
        createdAt: collabContent.created_at,
        updatedAt: collabContent.updated_at,
      };
    } catch (error) {
      logger.error('Error updating collaborative content', { error, id });
      throw error;
    }
  }

  async addCollaborator(id: string, userId: string): Promise<CollaborativeContent | null> {
    const query = `
      UPDATE collaborative_contents
      SET 
        contributors = array_append(contributors, $2),
        updated_at = NOW()
      WHERE id = $1
      RETURNING 
        id, 
        base_content_id, 
        contributors, 
        version_history, 
        current_version, 
        conflict_resolution, 
        last_modified_by, 
        created_at, 
        updated_at
    `;
    
    try {
      const result: QueryResult = await this.pool.query(query, [id, userId]);
      
      if (result.rows.length === 0) {
        return null;
      }
      
      const collabContent = result.rows[0];
      return {
        id: collabContent.id,
        baseContentId: collabContent.base_content_id,
        contributors: collabContent.contributors,
        versionHistory: collabContent.version_history,
        currentVersion: collabContent.current_version,
        conflictResolution: collabContent.conflict_resolution,
        lastModifiedBy: collabContent.last_modified_by,
        createdAt: collabContent.created_at,
        updatedAt: collabContent.updated_at,
      };
    } catch (error) {
      logger.error('Error adding collaborator', { error, id, userId });
      throw error;
    }
  }

  async removeCollaborator(id: string, userId: string): Promise<CollaborativeContent | null> {
    const query = `
      UPDATE collaborative_contents
      SET 
        contributors = array_remove(contributors, $2),
        updated_at = NOW()
      WHERE id = $1
      RETURNING 
        id, 
        base_content_id, 
        contributors, 
        version_history, 
        current_version, 
        conflict_resolution, 
        last_modified_by, 
        created_at, 
        updated_at
    `;
    
    try {
      const result: QueryResult = await this.pool.query(query, [id, userId]);
      
      if (result.rows.length === 0) {
        return null;
      }
      
      const collabContent = result.rows[0];
      return {
        id: collabContent.id,
        baseContentId: collabContent.base_content_id,
        contributors: collabContent.contributors,
        versionHistory: collabContent.version_history,
        currentVersion: collabContent.current_version,
        conflictResolution: collabContent.conflict_resolution,
        lastModifiedBy: collabContent.last_modified_by,
        createdAt: collabContent.created_at,
        updatedAt: collabContent.updated_at,
      };
    } catch (error) {
      logger.error('Error removing collaborator', { error, id, userId });
      throw error;
    }
  }

  async addVersionHistory(id: string, versionEntry: { version: number; content: string; contributorId: string; timestamp: Date; changes: string; }): Promise<CollaborativeContent | null> {
    const query = `
      UPDATE collaborative_contents
      SET 
        version_history = version_history || $2::jsonb,
        current_version = $3,
        last_modified_by = $4,
        updated_at = NOW()
      WHERE id = $1
      RETURNING 
        id, 
        base_content_id, 
        contributors, 
        version_history, 
        current_version, 
        conflict_resolution, 
        last_modified_by, 
        created_at, 
        updated_at
    `;
    
    try {
      const result: QueryResult = await this.pool.query(query, [id, JSON.stringify(versionEntry), versionEntry.version, versionEntry.contributorId]);
      
      if (result.rows.length === 0) {
        return null;
      }
      
      const collabContent = result.rows[0];
      return {
        id: collabContent.id,
        baseContentId: collabContent.base_content_id,
        contributors: collabContent.contributors,
        versionHistory: collabContent.version_history,
        currentVersion: collabContent.current_version,
        conflictResolution: collabContent.conflict_resolution,
        lastModifiedBy: collabContent.last_modified_by,
        createdAt: collabContent.created_at,
        updatedAt: collabContent.updated_at,
      };
    } catch (error) {
      logger.error('Error adding version history', { error, id, versionEntry });
      throw error;
    }
  }

  async deleteCollaborativeContent(id: string): Promise<boolean> {
    const query = `
      DELETE FROM collaborative_contents
      WHERE id = $1
    `;
    
    try {
      const result: QueryResult = await this.pool.query(query, [id]);
      return result.rowCount !== null && result.rowCount > 0;
    } catch (error) {
      logger.error('Error deleting collaborative content', { error, id });
      throw error;
    }
  }
}