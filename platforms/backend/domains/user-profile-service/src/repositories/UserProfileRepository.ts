import { Pool, QueryResult } from 'pg';
import { UserProfile } from '../models';
import { config } from '../config';
import { logger } from '../utils/logger';

export class UserProfileRepository {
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

  async createProfile(profileData: Omit<UserProfile, 'id' | 'createdAt' | 'updatedAt'>): Promise<UserProfile> {
    const { userId, personaId, name, handle, avatar, bio, links, privacySettings } = profileData;
    
    const query = `
      INSERT INTO user_profiles (user_id, persona_id, name, handle, avatar, bio, links, privacy_settings, is_online, last_seen, created_at, updated_at)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, true, NOW(), NOW(), NOW())
      RETURNING id, user_id, persona_id, name, handle, avatar, bio, links, privacy_settings, is_online, last_seen, created_at, updated_at
    `;
    
    try {
      const result: QueryResult = await this.pool.query(query, [
        userId, personaId, name, handle, avatar, bio, links, privacySettings
      ]);
      
      const profile = result.rows[0];
      return {
        id: profile.id,
        userId: profile.user_id,
        personaId: profile.persona_id,
        name: profile.name,
        handle: profile.handle,
        avatar: profile.avatar,
        bio: profile.bio,
        links: profile.links,
        privacySettings: profile.privacy_settings,
        isOnline: profile.is_online,
        lastSeen: profile.last_seen,
        createdAt: profile.created_at,
        updatedAt: profile.updated_at,
      };
    } catch (error) {
      logger.error('Error creating user profile', { error, userId, handle });
      throw error;
    }
  }

  async findProfileById(id: string): Promise<UserProfile | null> {
    const query = `
      SELECT id, user_id, persona_id, name, handle, avatar, bio, links, privacy_settings, is_online, last_seen, created_at, updated_at
      FROM user_profiles
      WHERE id = $1
    `;
    
    try {
      const result: QueryResult = await this.pool.query(query, [id]);
      
      if (result.rows.length === 0) {
        return null;
      }
      
      const profile = result.rows[0];
      return {
        id: profile.id,
        userId: profile.user_id,
        personaId: profile.persona_id,
        name: profile.name,
        handle: profile.handle,
        avatar: profile.avatar,
        bio: profile.bio,
        links: profile.links,
        privacySettings: profile.privacy_settings,
        isOnline: profile.is_online,
        lastSeen: profile.last_seen,
        createdAt: profile.created_at,
        updatedAt: profile.updated_at,
      };
    } catch (error) {
      logger.error('Error finding profile by ID', { error, id });
      throw error;
    }
  }

  async findProfileByUserIdAndPersonaId(userId: string, personaId: string): Promise<UserProfile | null> {
    const query = `
      SELECT id, user_id, persona_id, name, handle, avatar, bio, links, privacy_settings, is_online, last_seen, created_at, updated_at
      FROM user_profiles
      WHERE user_id = $1 AND persona_id = $2
    `;
    
    try {
      const result: QueryResult = await this.pool.query(query, [userId, personaId]);
      
      if (result.rows.length === 0) {
        return null;
      }
      
      const profile = result.rows[0];
      return {
        id: profile.id,
        userId: profile.user_id,
        personaId: profile.persona_id,
        name: profile.name,
        handle: profile.handle,
        avatar: profile.avatar,
        bio: profile.bio,
        links: profile.links,
        privacySettings: profile.privacy_settings,
        isOnline: profile.is_online,
        lastSeen: profile.last_seen,
        createdAt: profile.created_at,
        updatedAt: profile.updated_at,
      };
    } catch (error) {
      logger.error('Error finding profile by user and persona ID', { error, userId, personaId });
      throw error;
    }
  }

  async findProfileByHandle(handle: string): Promise<UserProfile | null> {
    const query = `
      SELECT id, user_id, persona_id, name, handle, avatar, bio, links, privacy_settings, is_online, last_seen, created_at, updated_at
      FROM user_profiles
      WHERE handle = $1
    `;
    
    try {
      const result: QueryResult = await this.pool.query(query, [handle]);
      
      if (result.rows.length === 0) {
        return null;
      }
      
      const profile = result.rows[0];
      return {
        id: profile.id,
        userId: profile.user_id,
        personaId: profile.persona_id,
        name: profile.name,
        handle: profile.handle,
        avatar: profile.avatar,
        bio: profile.bio,
        links: profile.links,
        privacySettings: profile.privacy_settings,
        isOnline: profile.is_online,
        lastSeen: profile.last_seen,
        createdAt: profile.created_at,
        updatedAt: profile.updated_at,
      };
    } catch (error) {
      logger.error('Error finding profile by handle', { error, handle });
      throw error;
    }
  }

  async updateProfile(id: string, updateData: Partial<UserProfile>): Promise<UserProfile | null> {
    const { name, handle, avatar, bio, links, privacySettings, isOnline } = updateData;
    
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
    
    if (links !== undefined) {
      fields.push(`links = $${paramIndex}`);
      values.push(links);
      paramIndex++;
    }
    
    if (privacySettings !== undefined) {
      fields.push(`privacy_settings = $${paramIndex}`);
      values.push(privacySettings);
      paramIndex++;
    }
    
    if (isOnline !== undefined) {
      fields.push(`is_online = $${paramIndex}`);
      values.push(isOnline);
      paramIndex++;
    }
    
    // Always update last_seen if online status changes to true
    if (isOnline === true) {
      fields.push(`last_seen = NOW()`);
    }
    
    // Always update updated_at
    fields.push(`updated_at = NOW()`);
    
    if (fields.length === 1) { // Only updated_at was updated
      return await this.findProfileById(id);
    }
    
    const query = `
      UPDATE user_profiles
      SET ${fields.join(', ')}
      WHERE id = $1
      RETURNING id, user_id, persona_id, name, handle, avatar, bio, links, privacy_settings, is_online, last_seen, created_at, updated_at
    `;
    
    try {
      values.unshift(id); // Add ID as first parameter
      const result: QueryResult = await this.pool.query(query, values);
      
      if (result.rows.length === 0) {
        return null;
      }
      
      const profile = result.rows[0];
      return {
        id: profile.id,
        userId: profile.user_id,
        personaId: profile.persona_id,
        name: profile.name,
        handle: profile.handle,
        avatar: profile.avatar,
        bio: profile.bio,
        links: profile.links,
        privacySettings: profile.privacy_settings,
        isOnline: profile.is_online,
        lastSeen: profile.last_seen,
        createdAt: profile.created_at,
        updatedAt: profile.updated_at,
      };
    } catch (error) {
      logger.error('Error updating profile', { error, id });
      throw error;
    }
  }

  async deleteProfile(id: string): Promise<boolean> {
    const query = `
      DELETE FROM user_profiles
      WHERE id = $1
    `;
    
    try {
      const result: QueryResult = await this.pool.query(query, [id]);
      return result.rowCount !== null && result.rowCount > 0;
    } catch (error) {
      logger.error('Error deleting profile', { error, id });
      throw error;
    }
  }
}