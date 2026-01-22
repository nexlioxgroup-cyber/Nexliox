import { Pool, QueryResult } from 'pg';
import { CollaborativeBoard } from '../models';
import { config } from '../config';
import { logger } from '../utils/logger';

export class CollaborativeBoardRepository {
  private pool: Pool;

  constructor() {
    this.pool = new Pool({
      connectionString: config.DATABASE_URL,
      ssl: config.DATABASE_SSL ? { rejectUnauthorized: false } : false,
    });

    // Test the connection
    this.pool.on('connect', () => {
      logger.info('Connected to PostgreSQL database for collaborative boards');
    });

    this.pool.on('error', (err) => {
      logger.error('Database connection error for collaborative boards', err);
    });
  }

  async createBoard(boardData: Omit<CollaborativeBoard, 'id' | 'createdAt' | 'updatedAt'>): Promise<CollaborativeBoard> {
    const { 
      title, 
      type, 
      ownerId, 
      ownerPersonaId, 
      collaborators, 
      items, 
      privacy, 
      isArchived 
    } = boardData;
    
    const query = `
      INSERT INTO collaborative_boards (
        title, 
        type, 
        owner_id, 
        owner_persona_id, 
        collaborators, 
        items, 
        privacy, 
        is_archived, 
        created_at, 
        updated_at
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW(), NOW())
      RETURNING 
        id, 
        title, 
        type, 
        owner_id, 
        owner_persona_id, 
        collaborators, 
        items, 
        privacy, 
        is_archived, 
        created_at, 
        updated_at
    `;
    
    try {
      const result: QueryResult = await this.pool.query(query, [
        title, 
        type, 
        ownerId, 
        ownerPersonaId, 
        collaborators, 
        JSON.stringify(items), 
        privacy, 
        isArchived
      ]);
      
      const board = result.rows[0];
      return {
        id: board.id,
        title: board.title,
        type: board.type,
        ownerId: board.owner_id,
        ownerPersonaId: board.owner_persona_id,
        collaborators: board.collaborators,
        items: board.items,
        privacy: board.privacy,
        isArchived: board.is_archived,
        createdAt: board.created_at,
        updatedAt: board.updated_at,
      };
    } catch (error) {
      logger.error('Error creating collaborative board', { error, ownerId, title });
      throw error;
    }
  }

  async findBoardById(id: string): Promise<CollaborativeBoard | null> {
    const query = `
      SELECT 
        id, 
        title, 
        type, 
        owner_id, 
        owner_persona_id, 
        collaborators, 
        items, 
        privacy, 
        is_archived, 
        created_at, 
        updated_at
      FROM collaborative_boards
      WHERE id = $1
    `;
    
    try {
      const result: QueryResult = await this.pool.query(query, [id]);
      
      if (result.rows.length === 0) {
        return null;
      }
      
      const board = result.rows[0];
      return {
        id: board.id,
        title: board.title,
        type: board.type,
        ownerId: board.owner_id,
        ownerPersonaId: board.owner_persona_id,
        collaborators: board.collaborators,
        items: board.items,
        privacy: board.privacy,
        isArchived: board.is_archived,
        createdAt: board.created_at,
        updatedAt: board.updated_at,
      };
    } catch (error) {
      logger.error('Error finding collaborative board by ID', { error, id });
      throw error;
    }
  }

  async findBoardsByOwnerId(ownerId: string, limit: number = 20, offset: number = 0): Promise<CollaborativeBoard[]> {
    const query = `
      SELECT 
        id, 
        title, 
        type, 
        owner_id, 
        owner_persona_id, 
        collaborators, 
        items, 
        privacy, 
        is_archived, 
        created_at, 
        updated_at
      FROM collaborative_boards
      WHERE owner_id = $1
      ORDER BY created_at DESC
      LIMIT $2 OFFSET $3
    `;
    
    try {
      const result: QueryResult = await this.pool.query(query, [ownerId, limit, offset]);
      
      return result.rows.map(board => ({
        id: board.id,
        title: board.title,
        type: board.type,
        ownerId: board.owner_id,
        ownerPersonaId: board.owner_persona_id,
        collaborators: board.collaborators,
        items: board.items,
        privacy: board.privacy,
        isArchived: board.is_archived,
        createdAt: board.created_at,
        updatedAt: board.updated_at,
      }));
    } catch (error) {
      logger.error('Error finding collaborative boards by owner ID', { error, ownerId });
      throw error;
    }
  }

  async findBoardsByCollaboratorId(collaboratorId: string, limit: number = 20, offset: number = 0): Promise<CollaborativeBoard[]> {
    const query = `
      SELECT 
        id, 
        title, 
        type, 
        owner_id, 
        owner_persona_id, 
        collaborators, 
        items, 
        privacy, 
        is_archived, 
        created_at, 
        updated_at
      FROM collaborative_boards
      WHERE $1 = ANY(collaborators)
      ORDER BY created_at DESC
      LIMIT $2 OFFSET $3
    `;
    
    try {
      const result: QueryResult = await this.pool.query(query, [collaboratorId, limit, offset]);
      
      return result.rows.map(board => ({
        id: board.id,
        title: board.title,
        type: board.type,
        ownerId: board.owner_id,
        ownerPersonaId: board.owner_persona_id,
        collaborators: board.collaborators,
        items: board.items,
        privacy: board.privacy,
        isArchived: board.is_archived,
        createdAt: board.created_at,
        updatedAt: board.updated_at,
      }));
    } catch (error) {
      logger.error('Error finding collaborative boards by collaborator ID', { error, collaboratorId });
      throw error;
    }
  }

  async updateBoard(id: string, updateData: Partial<CollaborativeBoard>): Promise<CollaborativeBoard | null> {
    const { 
      title, 
      collaborators, 
      items, 
      privacy, 
      isArchived 
    } = updateData;
    
    // Build dynamic query based on provided fields
    const fields: string[] = [];
    const values: any[] = [];
    let paramIndex = 2; // $1 is for the ID
    
    if (title !== undefined) {
      fields.push(`title = $${paramIndex}`);
      values.push(title);
      paramIndex++;
    }
    
    if (collaborators !== undefined) {
      fields.push(`collaborators = $${paramIndex}`);
      values.push(collaborators);
      paramIndex++;
    }
    
    if (items !== undefined) {
      fields.push(`items = $${paramIndex}`);
      values.push(JSON.stringify(items));
      paramIndex++;
    }
    
    if (privacy !== undefined) {
      fields.push(`privacy = $${paramIndex}`);
      values.push(privacy);
      paramIndex++;
    }
    
    if (isArchived !== undefined) {
      fields.push(`is_archived = $${paramIndex}`);
      values.push(isArchived);
      paramIndex++;
    }
    
    // Always update updated_at
    fields.push(`updated_at = NOW()`);
    
    if (fields.length === 1) { // Only updated_at was updated
      return await this.findBoardById(id);
    }
    
    const query = `
      UPDATE collaborative_boards
      SET ${fields.join(', ')}
      WHERE id = $1
      RETURNING 
        id, 
        title, 
        type, 
        owner_id, 
        owner_persona_id, 
        collaborators, 
        items, 
        privacy, 
        is_archived, 
        created_at, 
        updated_at
    `;
    
    try {
      values.unshift(id); // Add ID as first parameter
      const result: QueryResult = await this.pool.query(query, values);
      
      if (result.rows.length === 0) {
        return null;
      }
      
      const board = result.rows[0];
      return {
        id: board.id,
        title: board.title,
        type: board.type,
        ownerId: board.owner_id,
        ownerPersonaId: board.owner_persona_id,
        collaborators: board.collaborators,
        items: board.items,
        privacy: board.privacy,
        isArchived: board.is_archived,
        createdAt: board.created_at,
        updatedAt: board.updated_at,
      };
    } catch (error) {
      logger.error('Error updating collaborative board', { error, id });
      throw error;
    }
  }

  async deleteBoard(id: string): Promise<boolean> {
    const query = `
      DELETE FROM collaborative_boards
      WHERE id = $1
    `;
    
    try {
      const result: QueryResult = await this.pool.query(query, [id]);
      return result.rowCount !== null && result.rowCount > 0;
    } catch (error) {
      logger.error('Error deleting collaborative board', { error, id });
      throw error;
    }
  }

  async addItemToBoard(boardId: string, item: { contentId: string; position: number; addedBy: string; metadata: Record<string, any>; }): Promise<CollaborativeBoard | null> {
    const query = `
      UPDATE collaborative_boards
      SET 
        items = items || $2::jsonb,
        updated_at = NOW()
      WHERE id = $1
      RETURNING 
        id, 
        title, 
        type, 
        owner_id, 
        owner_persona_id, 
        collaborators, 
        items, 
        privacy, 
        is_archived, 
        created_at, 
        updated_at
    `;
    
    const newItem = {
      id: require('uuid').v4(),
      contentId: item.contentId,
      position: item.position,
      addedBy: item.addedBy,
      addedAt: new Date(),
      metadata: item.metadata
    };
    
    try {
      const result: QueryResult = await this.pool.query(query, [boardId, JSON.stringify(newItem)]);
      
      if (result.rows.length === 0) {
        return null;
      }
      
      const board = result.rows[0];
      return {
        id: board.id,
        title: board.title,
        type: board.type,
        ownerId: board.owner_id,
        ownerPersonaId: board.owner_persona_id,
        collaborators: board.collaborators,
        items: board.items,
        privacy: board.privacy,
        isArchived: board.is_archived,
        createdAt: board.created_at,
        updatedAt: board.updated_at,
      };
    } catch (error) {
      logger.error('Error adding item to collaborative board', { error, boardId, item });
      throw error;
    }
  }

  async removeItemFromBoard(boardId: string, itemId: string): Promise<CollaborativeBoard | null> {
    const query = `
      UPDATE collaborative_boards
      SET 
        items = (
          SELECT jsonb_agg(item)
          FROM jsonb_array_elements(items) AS item
          WHERE item->>'id' <> $2
        ),
        updated_at = NOW()
      WHERE id = $1
      RETURNING 
        id, 
        title, 
        type, 
        owner_id, 
        owner_persona_id, 
        collaborators, 
        items, 
        privacy, 
        is_archived, 
        created_at, 
        updated_at
    `;
    
    try {
      const result: QueryResult = await this.pool.query(query, [boardId, itemId]);
      
      if (result.rows.length === 0) {
        return null;
      }
      
      const board = result.rows[0];
      return {
        id: board.id,
        title: board.title,
        type: board.type,
        ownerId: board.owner_id,
        ownerPersonaId: board.owner_persona_id,
        collaborators: board.collaborators,
        items: board.items,
        privacy: board.privacy,
        isArchived: board.is_archived,
        createdAt: board.created_at,
        updatedAt: board.updated_at,
      };
    } catch (error) {
      logger.error('Error removing item from collaborative board', { error, boardId, itemId });
      throw error;
    }
  }
}