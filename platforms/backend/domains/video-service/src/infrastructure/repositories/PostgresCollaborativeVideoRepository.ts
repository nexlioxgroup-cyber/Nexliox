import { Pool } from 'pg';
import { CollaborativeVideoRepository } from '../../domain/repositories/CollaborativeVideoRepository';
import { CollaborativeVideo } from '../../domain/models/CollaborativeVideo';
import { Video } from '../../domain/models/Video';

export class PostgresCollaborativeVideoRepository implements CollaborativeVideoRepository {
  constructor(private readonly pool: Pool) {}

  async create(video: CollaborativeVideo): Promise<CollaborativeVideo> {
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');

      // Insert the base video record
      const videoQuery = `
        INSERT INTO videos (
          id, user_id, title, description, duration, storage_refs, 
          thumb_ref, captions_ref, view_counts, status, visibility, 
          created_at, updated_at
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
        RETURNING *
      `;
      
      const videoResult = await client.query(videoQuery, [
        video.id,
        video.userId,
        video.title,
        video.description,
        video.duration,
        JSON.stringify(video.storageRefs),
        video.storageRefs.thumbnail,
        video.captionsRef,
        JSON.stringify(video.viewCounts),
        video.status,
        video.visibility,
        video.createdAt,
        video.updatedAt
      ]);

      // Insert collaborators
      if (video.collaborators && video.collaborators.length > 0) {
        const collaboratorQuery = `
          INSERT INTO collaborative_video_collaborators (
            video_id, user_id, role, contribution, credited
          ) VALUES ($1, $2, $3, $4, $5)
        `;
        
        for (const collaborator of video.collaborators) {
          await client.query(collaboratorQuery, [
            video.id,
            collaborator.userId,
            collaborator.role,
            collaborator.contribution,
            collaborator.credited
          ]);
        }
      }

      await client.query('COMMIT');
      
      return video;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  async findById(id: string): Promise<CollaborativeVideo | null> {
    const client = await this.pool.connect();
    try {
      // Get the base video
      const videoQuery = 'SELECT * FROM videos WHERE id = $1 AND deleted_at IS NULL';
      const videoResult = await client.query(videoQuery, [id]);
      
      if (videoResult.rows.length === 0) {
        return null;
      }
      
      const videoRow = videoResult.rows[0];
      
      // Get collaborators
      const collaboratorsQuery = 'SELECT * FROM collaborative_video_collaborators WHERE video_id = $1';
      const collaboratorsResult = await client.query(collaboratorsQuery, [id]);
      
      // Get collaboration requests
      const requestsQuery = 'SELECT * FROM collaborative_video_requests WHERE video_id = $1';
      const requestsResult = await client.query(requestsQuery, [id]);
      
      // Construct the collaborative video object
      const collaborativeVideo: CollaborativeVideo = {
        id: videoRow.id,
        userId: videoRow.user_id,
        title: videoRow.title,
        description: videoRow.description,
        duration: videoRow.duration,
        storageRefs: {
          original: videoRow.storage_refs.original,
          transcoded: videoRow.storage_refs.transcoded,
          thumbnail: videoRow.storage_refs.thumbnail
        },
        captionsRef: videoRow.captions_ref,
        viewCounts: videoRow.view_counts,
        status: videoRow.status,
        visibility: videoRow.visibility,
        createdAt: videoRow.created_at,
        updatedAt: videoRow.updated_at,
        collaborators: collaboratorsResult.rows.map(row => ({
          userId: row.user_id,
          role: row.role,
          contribution: row.contribution,
          credited: row.credited
        })),
        allowCollaboration: true, // Default to true for collaborative videos
        collaborationRequests: requestsResult.rows.map(row => ({
          userId: row.target_user_id,
          status: row.status,
          requestedAt: row.created_at,
          respondedAt: row.responded_at
        }))
      };

      return collaborativeVideo;
    } finally {
      client.release();
    }
  }

  async findByUserId(userId: string, limit: number, offset: number): Promise<CollaborativeVideo[]> {
    const client = await this.pool.connect();
    try {
      // Get videos where the user is the owner
      const videoQuery = `
        SELECT DISTINCT v.* 
        FROM videos v
        LEFT JOIN collaborative_video_collaborators cvc ON v.id = cvc.video_id
        WHERE (v.user_id = $1 OR cvc.user_id = $1) 
        AND v.deleted_at IS NULL
        ORDER BY v.created_at DESC
        LIMIT $2 OFFSET $3
      `;
      
      const videoResult = await client.query(videoQuery, [userId, limit, offset]);
      
      const videos: CollaborativeVideo[] = [];
      
      for (const videoRow of videoResult.rows) {
        // Get collaborators
        const collaboratorsQuery = 'SELECT * FROM collaborative_video_collaborators WHERE video_id = $1';
        const collaboratorsResult = await client.query(collaboratorsQuery, [videoRow.id]);
        
        // Get collaboration requests
        const requestsQuery = 'SELECT * FROM collaborative_video_requests WHERE video_id = $1';
        const requestsResult = await client.query(requestsQuery, [videoRow.id]);
        
        const collaborativeVideo: CollaborativeVideo = {
          id: videoRow.id,
          userId: videoRow.user_id,
          title: videoRow.title,
          description: videoRow.description,
          duration: videoRow.duration,
          storageRefs: {
            original: videoRow.storage_refs.original,
            transcoded: videoRow.storage_refs.transcoded,
            thumbnail: videoRow.storage_refs.thumbnail
          },
          captionsRef: videoRow.captions_ref,
          viewCounts: videoRow.view_counts,
          status: videoRow.status,
          visibility: videoRow.visibility,
          createdAt: videoRow.created_at,
          updatedAt: videoRow.updated_at,
          collaborators: collaboratorsResult.rows.map(row => ({
            userId: row.user_id,
            role: row.role,
            contribution: row.contribution,
            credited: row.credited
          })),
          allowCollaboration: true,
          collaborationRequests: requestsResult.rows.map(row => ({
            userId: row.target_user_id,
            status: row.status,
            requestedAt: row.created_at,
            respondedAt: row.responded_at
          }))
        };
        
        videos.push(collaborativeVideo);
      }
      
      return videos;
    } finally {
      client.release();
    }
  }

  async findByCollaboratorId(collaboratorId: string, limit: number, offset: number): Promise<CollaborativeVideo[]> {
    const client = await this.pool.connect();
    try {
      // Get videos where the user is a collaborator (not the owner)
      const videoQuery = `
        SELECT DISTINCT v.* 
        FROM videos v
        INNER JOIN collaborative_video_collaborators cvc ON v.id = cvc.video_id
        WHERE cvc.user_id = $1 AND v.user_id != $1
        AND v.deleted_at IS NULL
        ORDER BY v.created_at DESC
        LIMIT $2 OFFSET $3
      `;
      
      const videoResult = await client.query(videoQuery, [collaboratorId, limit, offset]);
      
      const videos: CollaborativeVideo[] = [];
      
      for (const videoRow of videoResult.rows) {
        // Get collaborators
        const collaboratorsQuery = 'SELECT * FROM collaborative_video_collaborators WHERE video_id = $1';
        const collaboratorsResult = await client.query(collaboratorsQuery, [videoRow.id]);
        
        // Get collaboration requests
        const requestsQuery = 'SELECT * FROM collaborative_video_requests WHERE video_id = $1';
        const requestsResult = await client.query(requestsQuery, [videoRow.id]);
        
        const collaborativeVideo: CollaborativeVideo = {
          id: videoRow.id,
          userId: videoRow.user_id,
          title: videoRow.title,
          description: videoRow.description,
          duration: videoRow.duration,
          storageRefs: {
            original: videoRow.storage_refs.original,
            transcoded: videoRow.storage_refs.transcoded,
            thumbnail: videoRow.storage_refs.thumbnail
          },
          captionsRef: videoRow.captions_ref,
          viewCounts: videoRow.view_counts,
          status: videoRow.status,
          visibility: videoRow.visibility,
          createdAt: videoRow.created_at,
          updatedAt: videoRow.updated_at,
          collaborators: collaboratorsResult.rows.map(row => ({
            userId: row.user_id,
            role: row.role,
            contribution: row.contribution,
            credited: row.credited
          })),
          allowCollaboration: true,
          collaborationRequests: requestsResult.rows.map(row => ({
            userId: row.target_user_id,
            status: row.status,
            requestedAt: row.created_at,
            respondedAt: row.responded_at
          }))
        };
        
        videos.push(collaborativeVideo);
      }
      
      return videos;
    } finally {
      client.release();
    }
  }

  async update(id: string, updates: Partial<CollaborativeVideo>): Promise<CollaborativeVideo> {
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');
      
      // Update the base video record
      const updateFields: string[] = [];
      const updateValues: any[] = [];
      let paramCounter = 1;
      
      if (updates.title !== undefined) {
        updateFields.push(`title = $${paramCounter++}`);
        updateValues.push(updates.title);
      }
      
      if (updates.description !== undefined) {
        updateFields.push(`description = $${paramCounter++}`);
        updateValues.push(updates.description);
      }
      
      if (updates.visibility !== undefined) {
        updateFields.push(`visibility = $${paramCounter++}`);
        updateValues.push(updates.visibility);
      }
      
      if (updates.status !== undefined) {
        updateFields.push(`status = $${paramCounter++}`);
        updateValues.push(updates.status);
      }
      
      if (updates.storageRefs !== undefined) {
        updateFields.push(`storage_refs = $${paramCounter++}`);
        updateValues.push(JSON.stringify(updates.storageRefs));
      }
      
      if (updates.captionsRef !== undefined) {
        updateFields.push(`captions_ref = $${paramCounter++}`);
        updateValues.push(updates.captionsRef);
      }
      
      if (updates.viewCounts !== undefined) {
        updateFields.push(`view_counts = $${paramCounter++}`);
        updateValues.push(JSON.stringify(updates.viewCounts));
      }
      
      if (updateFields.length > 0) {
        updateValues.push(id);
        const videoQuery = `
          UPDATE videos 
          SET ${updateFields.join(', ')}, updated_at = CURRENT_TIMESTAMP
          WHERE id = $${paramCounter}
          RETURNING *
        `;
        
        await client.query(videoQuery, updateValues);
      }
      
      await client.query('COMMIT');
      
      // Return the updated video
      return await this.findById(id) as CollaborativeVideo;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  async delete(id: string): Promise<void> {
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');
      
      // Soft delete the video
      const deleteQuery = 'UPDATE videos SET deleted_at = CURRENT_TIMESTAMP WHERE id = $1';
      await client.query(deleteQuery, [id]);
      
      await client.query('COMMIT');
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  async addCollaborator(
    videoId: string, 
    collaborator: { userId: string; role: string; contribution: string; credited: boolean }
  ): Promise<CollaborativeVideo> {
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');
      
      // Check if collaborator already exists
      const checkQuery = 'SELECT * FROM collaborative_video_collaborators WHERE video_id = $1 AND user_id = $2';
      const checkResult = await client.query(checkQuery, [videoId, collaborator.userId]);
      
      if (checkResult.rows.length > 0) {
        // Update existing collaborator
        const updateQuery = `
          UPDATE collaborative_video_collaborators 
          SET role = $3, contribution = $4, credited = $5, updated_at = CURRENT_TIMESTAMP
          WHERE video_id = $1 AND user_id = $2
        `;
        await client.query(updateQuery, [
          videoId,
          collaborator.userId,
          collaborator.role,
          collaborator.contribution,
          collaborator.credited
        ]);
      } else {
        // Add new collaborator
        const insertQuery = `
          INSERT INTO collaborative_video_collaborators (
            video_id, user_id, role, contribution, credited
          ) VALUES ($1, $2, $3, $4, $5)
        `;
        await client.query(insertQuery, [
          videoId,
          collaborator.userId,
          collaborator.role,
          collaborator.contribution,
          collaborator.credited
        ]);
      }
      
      await client.query('COMMIT');
      
      // Return the updated video
      return await this.findById(videoId) as CollaborativeVideo;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  async removeCollaborator(videoId: string, userId: string): Promise<CollaborativeVideo> {
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');
      
      // Remove collaborator
      const deleteQuery = 'DELETE FROM collaborative_video_collaborators WHERE video_id = $1 AND user_id = $2';
      await client.query(deleteQuery, [videoId, userId]);
      
      await client.query('COMMIT');
      
      // Return the updated video
      return await this.findById(videoId) as CollaborativeVideo;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }

  async updateCollaborator(
    videoId: string, 
    userId: string, 
    updates: Partial<{ role: string; contribution: string; credited: boolean }>
  ): Promise<CollaborativeVideo> {
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');
      
      const updateFields: string[] = [];
      const updateValues: any[] = [];
      let paramCounter = 1;
      
      if (updates.role !== undefined) {
        updateFields.push(`role = $${paramCounter++}`);
        updateValues.push(updates.role);
      }
      
      if (updates.contribution !== undefined) {
        updateFields.push(`contribution = $${paramCounter++}`);
        updateValues.push(updates.contribution);
      }
      
      if (updates.credited !== undefined) {
        updateFields.push(`credited = $${paramCounter++}`);
        updateValues.push(updates.credited);
      }
      
      if (updateFields.length > 0) {
        updateValues.push(videoId);
        updateValues.push(userId);
        const updateQuery = `
          UPDATE collaborative_video_collaborators 
          SET ${updateFields.join(', ')}, updated_at = CURRENT_TIMESTAMP
          WHERE video_id = $${paramCounter++} AND user_id = $${paramCounter}
        `;
        
        await client.query(updateQuery, updateValues);
      }
      
      await client.query('COMMIT');
      
      // Return the updated video
      return await this.findById(videoId) as CollaborativeVideo;
    } catch (error) {
      await client.query('ROLLBACK');
      throw error;
    } finally {
      client.release();
    }
  }
}
