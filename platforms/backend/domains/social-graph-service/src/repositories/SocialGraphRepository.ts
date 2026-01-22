import { Pool } from 'pg';
import { config } from '../config';
import { logger } from '../utils/logger';
import { Edge, FollowRequest, ConnectionCounter, RelationshipAudit } from '../models';

export class SocialGraphRepository {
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

  async createEdge(edgeData: Omit<Edge, 'id' | 'createdAt' | 'updatedAt'>): Promise<Edge> {
    const client = await this.pool.connect();
    try {
      const query = `
        INSERT INTO edges (id, source_user_id, source_user_persona_id, target_user_id, target_user_persona_id, relationship_type, status, expires_at, created_at, updated_at)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW(), NOW())
        RETURNING id, source_user_id as "sourceUserId", source_user_persona_id as "sourceUserPersonaId", target_user_id as "targetUserId", target_user_persona_id as "targetUserPersonaId", relationship_type as "relationshipType", status, created_at as "createdAt", updated_at as "updatedAt", expires_at as "expiresAt"
      `;
      const values = [
        require('uuid').v4(),
        edgeData.sourceUserId,
        edgeData.sourceUserPersonaId,
        edgeData.targetUserId,
        edgeData.targetUserPersonaId,
        edgeData.relationshipType,
        edgeData.status,
        edgeData.expiresAt
      ];

      const result = await client.query(query, values);
      return result.rows[0];
    } finally {
      client.release();
    }
  }

  async getEdgeById(edgeId: string): Promise<Edge | null> {
    const client = await this.pool.connect();
    try {
      const query = `
        SELECT id, source_user_id as "sourceUserId", source_user_persona_id as "sourceUserPersonaId", target_user_id as "targetUserId", target_user_persona_id as "targetUserPersonaId", relationship_type as "relationshipType", status, created_at as "createdAt", updated_at as "updatedAt", expires_at as "expiresAt"
        FROM edges
        WHERE id = $1
      `;
      const result = await client.query(query, [edgeId]);
      return result.rows.length > 0 ? result.rows[0] : null;
    } finally {
      client.release();
    }
  }

  async getEdgeByUsers(sourceUserId: string, targetUserId: string, relationshipType: string): Promise<Edge | null> {
    const client = await this.pool.connect();
    try {
      const query = `
        SELECT id, source_user_id as "sourceUserId", source_user_persona_id as "sourceUserPersonaId", target_user_id as "targetUserId", target_user_persona_id as "targetUserPersonaId", relationship_type as "relationshipType", status, created_at as "createdAt", updated_at as "updatedAt", expires_at as "expiresAt"
        FROM edges
        WHERE source_user_id = $1 AND target_user_id = $2 AND relationship_type = $3
      `;
      const result = await client.query(query, [sourceUserId, targetUserId, relationshipType]);
      return result.rows.length > 0 ? result.rows[0] : null;
    } finally {
      client.release();
    }
  }

  async updateEdge(edgeId: string, updateData: Partial<Edge>): Promise<Edge | null> {
    const client = await this.pool.connect();
    try {
      const updateFields: string[] = [];
      const values: any[] = [];
      let paramIndex = 2;

      if (updateData.status !== undefined) {
        updateFields.push(`status = $${paramIndex}`);
        values.push(updateData.status);
        paramIndex++;
      }
      if (updateData.expiresAt !== undefined) {
        updateFields.push(`expires_at = $${paramIndex}`);
        values.push(updateData.expiresAt);
        paramIndex++;
      }

      if (updateFields.length === 0) {
        // If no fields to update, just return the existing edge
        return await this.getEdgeById(edgeId);
      }

      updateFields.push(`updated_at = NOW()`);
      values.unshift(edgeId); // First value is the edge ID for WHERE clause

      const query = `
        UPDATE edges
        SET ${updateFields.join(', ')}
        WHERE id = $1
        RETURNING id, source_user_id as "sourceUserId", source_user_persona_id as "sourceUserPersonaId", target_user_id as "targetUserId", target_user_persona_id as "targetUserPersonaId", relationship_type as "relationshipType", status, created_at as "createdAt", updated_at as "updatedAt", expires_at as "expiresAt"
      `;

      const result = await client.query(query, values);
      return result.rows.length > 0 ? result.rows[0] : null;
    } finally {
      client.release();
    }
  }

  async deleteEdge(edgeId: string, userId: string): Promise<boolean> {
    const client = await this.pool.connect();
    try {
      // Check if the user is the source of the edge (has permission to delete)
      const query = 'DELETE FROM edges WHERE id = $1 AND source_user_id = $2';
      const result = await client.query(query, [edgeId, userId]);
      return result.rowCount !== null && result.rowCount > 0;
    } finally {
      client.release();
    }
  }

  async createFollowRequest(requestData: Omit<FollowRequest, 'id' | 'status' | 'createdAt' | 'updatedAt'>): Promise<FollowRequest> {
    const client = await this.pool.connect();
    try {
      const query = `
        INSERT INTO follow_requests (id, requester_id, requester_persona_id, target_user_id, target_user_persona_id, status, privacy_setting, created_at, updated_at)
        VALUES ($1, $2, $3, $4, $5, 'pending', $6, NOW(), NOW())
        RETURNING id, requester_id as "requesterId", requester_persona_id as "requesterPersonaId", target_user_id as "targetUserId", target_user_persona_id as "targetUserPersonaId", status, privacy_setting as "privacySetting", created_at as "createdAt", updated_at as "updatedAt"
      `;
      const values = [
        require('uuid').v4(),
        requestData.requesterId,
        requestData.requesterPersonaId,
        requestData.targetUserId,
        requestData.targetUserPersonaId,
        requestData.privacySetting
      ];

      const result = await client.query(query, values);
      return result.rows[0];
    } finally {
      client.release();
    }
  }

  async getFollowRequestById(requestId: string): Promise<FollowRequest | null> {
    const client = await this.pool.connect();
    try {
      const query = `
        SELECT id, requester_id as "requesterId", requester_persona_id as "requesterPersonaId", target_user_id as "targetUserId", target_user_persona_id as "targetUserPersonaId", status, privacy_setting as "privacySetting", created_at as "createdAt", updated_at as "updatedAt"
        FROM follow_requests
        WHERE id = $1
      `;
      const result = await client.query(query, [requestId]);
      return result.rows.length > 0 ? result.rows[0] : null;
    } finally {
      client.release();
    }
  }

  async getFollowRequestsByUser(userId: string, status?: string): Promise<FollowRequest[]> {
    const client = await this.pool.connect();
    try {
      let query = `
        SELECT id, requester_id as "requesterId", requester_persona_id as "requesterPersonaId", target_user_id as "targetUserId", target_user_persona_id as "targetUserPersonaId", status, privacy_setting as "privacySetting", created_at as "createdAt", updated_at as "updatedAt"
        FROM follow_requests
        WHERE target_user_id = $1
      `;
      const values: any[] = [userId];
      let paramIndex = 2;

      if (status) {
        query += ` AND status = $${paramIndex}`;
        values.push(status);
        paramIndex++;
      }

      query += ` ORDER BY created_at DESC`;

      const result = await client.query(query, values);
      return result.rows;
    } finally {
      client.release();
    }
  }

  async getFollowRequestsSentByUser(userId: string, status?: string): Promise<FollowRequest[]> {
    const client = await this.pool.connect();
    try {
      let query = `
        SELECT id, requester_id as "requesterId", requester_persona_id as "requesterPersonaId", target_user_id as "targetUserId", target_user_persona_id as "targetUserPersonaId", status, privacy_setting as "privacySetting", created_at as "createdAt", updated_at as "updatedAt"
        FROM follow_requests
        WHERE requester_id = $1
      `;
      const values: any[] = [userId];
      let paramIndex = 2;

      if (status) {
        query += ` AND status = $${paramIndex}`;
        values.push(status);
        paramIndex++;
      }

      query += ` ORDER BY created_at DESC`;

      const result = await client.query(query, values);
      return result.rows;
    } finally {
      client.release();
    }
  }

  async updateFollowRequest(requestId: string, status: 'accepted' | 'declined' | 'cancelled'): Promise<FollowRequest | null> {
    const client = await this.pool.connect();
    try {
      const query = `
        UPDATE follow_requests
        SET status = $2, updated_at = NOW()
        WHERE id = $1
        RETURNING id, requester_id as "requesterId", requester_persona_id as "requesterPersonaId", target_user_id as "targetUserId", target_user_persona_id as "targetUserPersonaId", status, privacy_setting as "privacySetting", created_at as "createdAt", updated_at as "updatedAt"
      `;
      const result = await client.query(query, [requestId, status]);
      return result.rows.length > 0 ? result.rows[0] : null;
    } finally {
      client.release();
    }
  }

  async getConnections(userId: string, relationshipType?: string): Promise<Edge[]> {
    const client = await this.pool.connect();
    try {
      let query = `
        SELECT id, source_user_id as "sourceUserId", source_user_persona_id as "sourceUserPersonaId", target_user_id as "targetUserId", target_user_persona_id as "targetUserPersonaId", relationship_type as "relationshipType", status, created_at as "createdAt", updated_at as "updatedAt", expires_at as "expiresAt"
        FROM edges
        WHERE (source_user_id = $1 OR target_user_id = $1) AND status = 'accepted'
      `;
      const values: any[] = [userId];
      let paramIndex = 2;

      if (relationshipType) {
        query += ` AND relationship_type = $${paramIndex}`;
        values.push(relationshipType);
        paramIndex++;
      }

      query += ` ORDER BY created_at DESC`;

      const result = await client.query(query, values);
      return result.rows;
    } finally {
      client.release();
    }
  }

  async getFollowers(userId: string): Promise<Edge[]> {
    const client = await this.pool.connect();
    try {
      const query = `
        SELECT id, source_user_id as "sourceUserId", source_user_persona_id as "sourceUserPersonaId", target_user_id as "targetUserId", target_user_persona_id as "targetUserPersonaId", relationship_type as "relationshipType", status, created_at as "createdAt", updated_at as "updatedAt", expires_at as "expiresAt"
        FROM edges
        WHERE target_user_id = $1 AND relationship_type = 'follow' AND status = 'accepted'
        ORDER BY created_at DESC
      `;
      const result = await client.query(query, [userId]);
      return result.rows;
    } finally {
      client.release();
    }
  }

  async getFollowing(userId: string): Promise<Edge[]> {
    const client = await this.pool.connect();
    try {
      const query = `
        SELECT id, source_user_id as "sourceUserId", source_user_persona_id as "sourceUserPersonaId", target_user_id as "targetUserId", target_user_persona_id as "targetUserPersonaId", relationship_type as "relationshipType", status, created_at as "createdAt", updated_at as "updatedAt", expires_at as "expiresAt"
        FROM edges
        WHERE source_user_id = $1 AND relationship_type = 'follow' AND status = 'accepted'
        ORDER BY created_at DESC
      `;
      const result = await client.query(query, [userId]);
      return result.rows;
    } finally {
      client.release();
    }
  }

  async getConnectionCount(userId: string): Promise<ConnectionCounter | null> {
    const client = await this.pool.connect();
    try {
      // Get followers count (users who follow this user)
      const followersQuery = `
        SELECT COUNT(*) as count
        FROM edges
        WHERE target_user_id = $1 AND relationship_type = 'follow' AND status = 'accepted'
      `;
      const followersResult = await client.query(followersQuery, [userId]);
      const followersCount = parseInt(followersResult.rows[0].count);

      // Get following count (users this user follows)
      const followingQuery = `
        SELECT COUNT(*) as count
        FROM edges
        WHERE source_user_id = $1 AND relationship_type = 'follow' AND status = 'accepted'
      `;
      const followingResult = await client.query(followingQuery, [userId]);
      const followingCount = parseInt(followingResult.rows[0].count);

      // Get friends count (mutual connections)
      const friendsQuery = `
        SELECT COUNT(*) as count
        FROM edges e1
        JOIN edges e2 ON e1.source_user_id = e2.target_user_id AND e1.target_user_id = e2.source_user_id
        WHERE e1.source_user_id = $1 AND e1.relationship_type = 'friend' AND e1.status = 'accepted'
          AND e2.relationship_type = 'friend' AND e2.status = 'accepted'
      `;
      const friendsResult = await client.query(friendsQuery, [userId]);
      const friendsCount = parseInt(friendsResult.rows[0].count);

      // Create or update counter record
      const counterQuery = `
        INSERT INTO connection_counters (id, user_id, followers_count, following_count, friends_count, created_at, updated_at)
        VALUES ($1, $2, $3, $4, $5, NOW(), NOW())
        ON CONFLICT (user_id) 
        DO UPDATE SET 
          followers_count = $3,
          following_count = $4,
          friends_count = $5,
          updated_at = NOW()
        RETURNING id, user_id as "userId", followers_count as "followersCount", following_count as "followingCount", friends_count as "friendsCount", created_at as "createdAt", updated_at as "updatedAt"
      `;
      const counterResult = await client.query(counterQuery, [
        require('uuid').v4(),
        userId,
        followersCount,
        followingCount,
        friendsCount
      ]);

      return counterResult.rows[0];
    } finally {
      client.release();
    }
  }

  async createRelationshipAudit(auditData: Omit<RelationshipAudit, 'id' | 'createdAt'>): Promise<RelationshipAudit> {
    const client = await this.pool.connect();
    try {
      const query = `
        INSERT INTO relationship_audits (id, edge_id, source_user_id, target_user_id, action, previous_status, new_status, reason, created_at)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW())
        RETURNING id, edge_id as "edgeId", source_user_id as "sourceUserId", target_user_id as "targetUserId", action, previous_status as "previousStatus", new_status as "newStatus", reason, created_at as "createdAt"
      `;
      const values = [
        require('uuid').v4(),
        auditData.edgeId,
        auditData.sourceUserId,
        auditData.targetUserId,
        auditData.action,
        auditData.previousStatus,
        auditData.newStatus,
        auditData.reason
      ];

      const result = await client.query(query, values);
      return result.rows[0];
    } finally {
      client.release();
    }
  }

  async getRelationshipAudits(userId: string, limit: number = 50, offset: number = 0): Promise<RelationshipAudit[]> {
    const client = await this.pool.connect();
    try {
      const query = `
        SELECT id, edge_id as "edgeId", source_user_id as "sourceUserId", target_user_id as "targetUserId", action, previous_status as "previousStatus", new_status as "newStatus", reason, created_at as "createdAt"
        FROM relationship_audits
        WHERE source_user_id = $1 OR target_user_id = $1
        ORDER BY created_at DESC
        LIMIT $2 OFFSET $3
      `;
      const result = await client.query(query, [userId, limit, offset]);
      return result.rows;
    } finally {
      client.release();
    }
  }
}