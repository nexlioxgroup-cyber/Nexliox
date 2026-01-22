import { Pool, QueryResult } from 'pg';
import { Persona } from '../domain/models/Persona';
import { config } from '../config';
import { logger } from '../utils/logger';

export class PersonaRepository {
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

  async createPersona(personaData: Omit<Persona, 'id' | 'createdAt' | 'updatedAt'>): Promise<Persona> {
    const { accountId, name, handle, avatar, bio, type, visibility, surfaces, privacySettings } = personaData;
    
    const query = `
      INSERT INTO personas (user_id, name, handle, avatar, bio, type, visibility, surfaces, privacy_settings, created_at, updated_at)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, NOW(), NOW())
      RETURNING id, user_id, name, handle, avatar, bio, type, visibility, surfaces, privacy_settings, created_at, updated_at
    `;
    
    try {
      const result: QueryResult = await this.pool.query(query, [
        accountId, name, handle, avatar, bio, type, visibility, surfaces, privacySettings
      ]);
      
      const persona = result.rows[0];
      return {
        id: persona.id,
        accountId: persona.user_id,
        name: persona.name,
        handle: persona.handle,
        avatar: persona.avatar,
        bio: persona.bio,
        type: persona.type,
        visibility: persona.visibility,
        surfaces: persona.surfaces,
        privacySettings: persona.privacy_settings,
        createdAt: persona.created_at,
        updatedAt: persona.updated_at,
      };
    } catch (error) {
      logger.error('Error creating persona', { error, accountId, handle });
      throw error;
    }
  }

  async findPersonaById(id: string): Promise<Persona | null> {
    const query = `
      SELECT id, user_id, name, handle, avatar, bio, type, visibility, surfaces, privacy_settings, is_active, feed_preferences, allowed_surfaces, created_at, updated_at, deleted_at
      FROM personas
      WHERE id = $1
    `;
    
    try {
      const result: QueryResult = await this.pool.query(query, [id]);
      
      if (result.rows.length === 0) {
        return null;
      }
      
      const persona = result.rows[0];
      return {
        id: persona.id,
        accountId: persona.user_id,
        name: persona.name,
        handle: persona.handle,
        avatar: persona.avatar,
        bio: persona.bio,
        type: persona.type,
        visibility: persona.visibility,
        surfaces: persona.surfaces,
        privacySettings: persona.privacy_settings,
        isActive: persona.is_active || false,
        feedPreferences: persona.feed_preferences,
        allowedSurfaces: persona.allowed_surfaces,
        createdAt: persona.created_at,
        updatedAt: persona.updated_at,
        deletedAt: persona.deleted_at,
      };
    } catch (error) {
      logger.error('Error finding persona by ID', { error, id });
      throw error;
    }
  }

  async findPersonasByAccountId(accountId: string): Promise<Persona[]> {
    const query = `
      SELECT id, user_id, name, handle, avatar, bio, type, visibility, surfaces, privacy_settings, is_active, feed_preferences, allowed_surfaces, created_at, updated_at, deleted_at
      FROM personas
      WHERE user_id = $1
      ORDER BY created_at DESC
    `;
    
    try {
      const result: QueryResult = await this.pool.query(query, [accountId]);
      
      return result.rows.map(persona => ({
        id: persona.id,
        accountId: persona.user_id,
        name: persona.name,
        handle: persona.handle,
        avatar: persona.avatar,
        bio: persona.bio,
        type: persona.type,
        visibility: persona.visibility,
        surfaces: persona.surfaces,
        privacySettings: persona.privacy_settings,
        isActive: persona.is_active || false,
        feedPreferences: persona.feed_preferences,
        allowedSurfaces: persona.allowed_surfaces,
        createdAt: persona.created_at,
        updatedAt: persona.updated_at,
        deletedAt: persona.deleted_at,
      }));
    } catch (error) {
      logger.error('Error finding personas by account ID', { error, accountId });
      throw error;
    }
  }

  async updatePersona(id: string, updateData: Partial<Persona>): Promise<Persona | null> {
    const { name, handle, avatar, bio, type, visibility, surfaces, privacySettings, isActive, feedPreferences, allowedSurfaces } = updateData;
    
    // Build dynamic query based on provided fields
    const fields: string[] = [];
    const values: any[] = [];
    let paramIndex = 2; // $1 is for the ID
    
    if (name !== undefined) {
      fields.push(`name = $${paramIndex}`);
      values.push(name);
      paramIndex++;
    }
    
    if (handle !== undefined) {
      fields.push(`handle = $${paramIndex}`);
      values.push(handle);
      paramIndex++;
    }
    
    if (avatar !== undefined) {
      fields.push(`avatar = $${paramIndex}`);
      values.push(avatar);
      paramIndex++;
    }
    
    if (bio !== undefined) {
      fields.push(`bio = $${paramIndex}`);
      values.push(bio);
      paramIndex++;
    }
    
    if (type !== undefined) {
      fields.push(`type = $${paramIndex}`);
      values.push(type);
      paramIndex++;
    }
    
    if (visibility !== undefined) {
      fields.push(`visibility = $${paramIndex}`);
      values.push(visibility);
      paramIndex++;
    }
    
    if (surfaces !== undefined) {
      fields.push(`surfaces = $${paramIndex}`);
      values.push(surfaces);
      paramIndex++;
    }
    
    if (privacySettings !== undefined) {
      fields.push(`privacy_settings = $${paramIndex}`);
      values.push(privacySettings);
      paramIndex++;
    }
    
    if (isActive !== undefined) {
      fields.push(`is_active = $${paramIndex}`);
      values.push(isActive);
      paramIndex++;
    }
    
    if (feedPreferences !== undefined) {
      fields.push(`feed_preferences = $${paramIndex}`);
      values.push(feedPreferences);
      paramIndex++;
    }
    
    if (allowedSurfaces !== undefined) {
      fields.push(`allowed_surfaces = $${paramIndex}`);
      values.push(allowedSurfaces);
      paramIndex++;
    }
    
    // Always update updated_at
    fields.push(`updated_at = NOW()`);
    
    if (fields.length === 1) { // Only updated_at was updated
      return await this.findPersonaById(id);
    }
    
    const query = `
      UPDATE personas
      SET ${fields.join(', ')}
      WHERE id = $1
      RETURNING id, user_id, name, handle, avatar, bio, type, visibility, surfaces, privacy_settings, is_active, feed_preferences, allowed_surfaces, created_at, updated_at, deleted_at
    `;
    
    try {
      values.unshift(id); // Add ID as first parameter
      const result: QueryResult = await this.pool.query(query, values);
      
      if (result.rows.length === 0) {
        return null;
      }
      
      const persona = result.rows[0];
      return {
        id: persona.id,
        accountId: persona.user_id,
        name: persona.name,
        handle: persona.handle,
        avatar: persona.avatar,
        bio: persona.bio,
        type: persona.type,
        visibility: persona.visibility,
        surfaces: persona.surfaces,
        privacySettings: persona.privacy_settings,
        isActive: persona.is_active || false,
        feedPreferences: persona.feed_preferences,
        allowedSurfaces: persona.allowed_surfaces,
        createdAt: persona.created_at,
        updatedAt: persona.updated_at,
        deletedAt: persona.deleted_at,
      };
    } catch (error) {
      logger.error('Error updating persona', { error, id });
      throw error;
    }
  }

  async deletePersona(id: string): Promise<boolean> {
    const query = `
      DELETE FROM personas
      WHERE id = $1
    `;
    
    try {
      const result: QueryResult = await this.pool.query(query, [id]);
      return result.rowCount !== null && result.rowCount > 0;
    } catch (error) {
      logger.error('Error deleting persona', { error, id });
      throw error;
    }
  }

  async countPersonasByAccountId(accountId: string): Promise<number> {
    const query = `
      SELECT COUNT(*) as count
      FROM personas
      WHERE user_id = $1
    `;
    
    try {
      const result: QueryResult = await this.pool.query(query, [accountId]);
      return parseInt(result.rows[0].count, 10);
    } catch (error) {
      logger.error('Error counting personas by account ID', { error, accountId });
      throw error;
    }
  }
}