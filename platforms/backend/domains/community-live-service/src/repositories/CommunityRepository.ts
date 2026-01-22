// 'pg' is imported dynamically in the constructor to allow unit tests to run without a PostgreSQL dependency present

import { v4 as uuidv4 } from 'uuid';
import { 
  Community, 
  CommunityMember, 
  LiveStream, 
  LiveStreamViewer, 
  LiveStreamChatMessage, 
  CommunityEvent, 
  CommunityPost, 
  CommunityPoll, 
  CommunityModeration,
  CommunityNotification
} from '../models';
import { config } from '../config';
import { logger } from '../utils/logger';

export class CommunityRepository {
  private pool: any;
  private discoveryStore?: Map<string, number>;

  constructor() {
    try {
      // eslint-disable-next-line @typescript-eslint/no-var-requires
      const { Pool } = require('pg');
      this.pool = new Pool({
        connectionString: config.DATABASE_URL,
        max: 20,
        idleTimeoutMillis: 30000,
        connectionTimeoutMillis: 2000,
      });

      this.pool.on('error', (err: Error) => {
        logger.error('Unexpected error on idle client', err);
      });
    } catch (e) {
      // In test environments without 'pg' installed, use an in-memory fallback for discovery radius
      this.pool = undefined;
      this.discoveryStore = new Map<string, number>();
    }
  }

  // Community methods
  async createCommunity(communityData: Omit<Community, 'id' | 'createdAt' | 'updatedAt' | 'memberCount'>): Promise<Community> {
    const client = await this.pool.connect();
    try {
      const query = `
        INSERT INTO communities (id, name, description, owner_id, type, visibility, member_count, max_members, category, tags, cover_image, profile_image, is_verified, is_active, created_at, updated_at)
        VALUES ($1, $2, $3, $4, $5, $6, 0, $7, $8, $9, $10, $11, $12, $13, NOW(), NOW())
        RETURNING id, name, description, owner_id as "ownerId", type, visibility, member_count as "memberCount", max_members as "maxMembers", category, tags, cover_image as "coverImage", profile_image as "profileImage", is_verified as "isVerified", is_active as "isActive", created_at as "createdAt", updated_at as "updatedAt", deleted_at as "deletedAt"
      `;
      const values = [
        uuidv4(),
        communityData.name,
        communityData.description,
        communityData.ownerId,
        communityData.type,
        communityData.visibility,
        communityData.maxMembers,
        communityData.category,
        communityData.tags,
        communityData.coverImage,
        communityData.profileImage,
        communityData.isVerified,
        communityData.isActive
      ];

      const result = await client.query(query, values);
      return result.rows[0];
    } finally {
      client.release();
    }
  }

  async getCommunityById(communityId: string): Promise<Community | null> {
    const client = await this.pool.connect();
    try {
      const query = `
        SELECT id, name, description, owner_id as "ownerId", type, visibility, member_count as "memberCount", max_members as "maxMembers", category, tags, cover_image as "coverImage", profile_image as "profileImage", is_verified as "isVerified", is_active as "isActive", created_at as "createdAt", updated_at as "updatedAt", deleted_at as "deletedAt"
        FROM communities
        WHERE id = $1 AND deleted_at IS NULL
      `;
      const result = await client.query(query, [communityId]);
      return result.rows[0] || null;
    } finally {
      client.release();
    }
  }

  async getCommunitiesByOwner(ownerId: string): Promise<Community[]> {
    const client = await this.pool.connect();
    try {
      const query = `
        SELECT id, name, description, owner_id as "ownerId", type, visibility, member_count as "memberCount", max_members as "maxMembers", category, tags, cover_image as "coverImage", profile_image as "profileImage", is_verified as "isVerified", is_active as "isActive", created_at as "createdAt", updated_at as "updatedAt", deleted_at as "deletedAt"
        FROM communities
        WHERE owner_id = $1 AND deleted_at IS NULL
        ORDER BY created_at DESC
      `;
      const result = await client.query(query, [ownerId]);
      return result.rows;
    } finally {
      client.release();
    }
  }

  async updateCommunity(communityId: string, communityData: Partial<Community>): Promise<Community | null> {
    const client = await this.pool.connect();
    try {
      // Build dynamic query based on provided fields
      const updateFields: string[] = [];
      const values: any[] = [];
      let valueIndex = 2;

      for (const [key, value] of Object.entries(communityData)) {
        if (key !== 'id' && key !== 'createdAt' && key !== 'updatedAt' && key !== 'memberCount') {
          updateFields.push(`${key.replace(/([A-Z])/g, '_$1').toLowerCase()} = $${valueIndex}`);
          values.push(value);
          valueIndex++;
        }
      }

      if (updateFields.length === 0) {
        return await this.getCommunityById(communityId);
      }

      values.unshift(communityId); // Add communityId as first parameter

      const query = `
        UPDATE communities
        SET ${updateFields.join(', ')}, updated_at = NOW()
        WHERE id = $1 AND deleted_at IS NULL
        RETURNING id, name, description, owner_id as "ownerId", type, visibility, member_count as "memberCount", max_members as "maxMembers", category, tags, cover_image as "coverImage", profile_image as "profileImage", is_verified as "isVerified", is_active as "isActive", created_at as "createdAt", updated_at as "updatedAt", deleted_at as "deletedAt"
      `;

      const result = await client.query(query, values);
      return result.rows[0] || null;
    } finally {
      client.release();
    }
  }

  async deleteCommunity(communityId: string): Promise<boolean> {
    const client = await this.pool.connect();
    try {
      const query = `
        UPDATE communities
        SET deleted_at = NOW()
        WHERE id = $1
        RETURNING id
      `;
      const result = await client.query(query, [communityId]);
      return result.rows.length > 0;
    } finally {
      client.release();
    }
  }

  // Community Member methods
  async addCommunityMember(memberData: Omit<CommunityMember, 'id' | 'createdAt' | 'updatedAt'>): Promise<CommunityMember> {
    const client = await this.pool.connect();
    try {
      const query = `
        INSERT INTO community_members (id, community_id, user_id, role, joined_at, is_banned, is_muted, mute_until, is_verified, permissions, created_at, updated_at)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, NOW(), NOW())
        ON CONFLICT (community_id, user_id)
        DO UPDATE SET
          role = EXCLUDED.role,
          is_banned = EXCLUDED.is_banned,
          is_muted = EXCLUDED.is_muted,
          mute_until = EXCLUDED.mute_until,
          is_verified = EXCLUDED.is_verified,
          permissions = EXCLUDED.permissions,
          updated_at = NOW()
        RETURNING id, community_id as "communityId", user_id as "userId", role, joined_at, is_banned as "isBanned", is_muted as "isMuted", mute_until as "muteUntil", is_verified as "isVerified", permissions, created_at as "createdAt", updated_at as "updatedAt"
      `;
      const values = [
        uuidv4(),
        memberData.communityId,
        memberData.userId,
        memberData.role,
        memberData.joinedAt,
        memberData.isBanned,
        memberData.isMuted,
        memberData.muteUntil,
        memberData.isVerified,
        memberData.permissions
      ];

      const result = await client.query(query, values);
      
      // Update member count in communities table
      await client.query(`
        UPDATE communities 
        SET member_count = (
          SELECT COUNT(*) 
          FROM community_members 
          WHERE community_id = $1 AND is_banned = false
        )
        WHERE id = $1
      `, [memberData.communityId]);
      
      return result.rows[0];
    } finally {
      client.release();
    }
  }

  // User discovery radius methods
  async getUserDiscoveryRadius(userId: string): Promise<number | null> {
    if (!this.pool) {
      const val = this.discoveryStore?.get(userId);
      return typeof val === 'number' ? val : null;
    }

    const client = await this.pool.connect();
    try {
      const query = `
        SELECT radius_meters FROM user_discovery_preferences WHERE user_id = $1
      `;
      const result = await client.query(query, [userId]);
      if (result.rows.length === 0) return null;
      return result.rows[0].radius_meters;
    } finally {
      client.release();
    }
  }

  async setUserDiscoveryRadius(userId: string, radiusMeters: number): Promise<number> {
    if (!this.pool) {
      this.discoveryStore?.set(userId, radiusMeters);
      return radiusMeters;
    }

    const client = await this.pool.connect();
    try {
      const query = `
        INSERT INTO user_discovery_preferences (user_id, radius_meters, created_at, updated_at)
        VALUES ($1, $2, NOW(), NOW())
        ON CONFLICT (user_id) DO UPDATE SET radius_meters = EXCLUDED.radius_meters, updated_at = NOW()
        RETURNING radius_meters
      `;
      const result = await client.query(query, [userId, radiusMeters]);
      return result.rows[0].radius_meters;
    } finally {
      client.release();
    }
  }

  async getCommunityMembers(communityId: string, limit: number = 50, offset: number = 0): Promise<CommunityMember[]> {
    const client = await this.pool.connect();
    try {
      const query = `
        SELECT id, community_id as "communityId", user_id as "userId", role, joined_at, is_banned as "isBanned", is_muted as "isMuted", mute_until as "muteUntil", is_verified as "isVerified", permissions, created_at as "createdAt", updated_at as "updatedAt"
        FROM community_members
        WHERE community_id = $1 AND is_banned = false
        ORDER BY joined_at DESC
        LIMIT $2 OFFSET $3
      `;
      const result = await client.query(query, [communityId, limit, offset]);
      return result.rows;
    } finally {
      client.release();
    }
  }

  async getCommunityMember(communityId: string, userId: string): Promise<CommunityMember | null> {
    const client = await this.pool.connect();
    try {
      const query = `
        SELECT id, community_id as "communityId", user_id as "userId", role, joined_at, is_banned as "isBanned", is_muted as "isMuted", mute_until as "muteUntil", is_verified as "isVerified", permissions, created_at as "createdAt", updated_at as "updatedAt"
        FROM community_members
        WHERE community_id = $1 AND user_id = $2
      `;
      const result = await client.query(query, [communityId, userId]);
      return result.rows[0] || null;
    } finally {
      client.release();
    }
  }

  async removeCommunityMember(communityId: string, userId: string): Promise<boolean> {
    const client = await this.pool.connect();
    try {
      const query = 'DELETE FROM community_members WHERE community_id = $1 AND user_id = $2 RETURNING id';
      const result = await client.query(query, [communityId, userId]);
      
      if (result.rows.length > 0) {
        // Update member count in communities table
        await client.query(`
          UPDATE communities 
          SET member_count = (
            SELECT COUNT(*) 
            FROM community_members 
            WHERE community_id = $1 AND is_banned = false
          )
          WHERE id = $1
        `, [communityId]);
      }
      
      return result.rows.length > 0;
    } finally {
      client.release();
    }
  }

  // Live Stream methods
  async createLiveStream(streamData: Omit<LiveStream, 'id' | 'createdAt' | 'updatedAt' | 'viewersCount'>): Promise<LiveStream> {
    const client = await this.pool.connect();
    try {
      const query = `
        INSERT INTO live_streams (id, title, description, streamer_id, community_id, start_time, end_time, status, viewers_count, max_viewers, stream_key, stream_url, thumbnail, is_recording, is_archived, category, tags, viewer_muted, chat_enabled, privacy_level, created_at, updated_at)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 0, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19, NOW(), NOW())
        RETURNING id, title, description, streamer_id as "streamerId", community_id as "communityId", start_time as "startTime", end_time as "endTime", status, viewers_count as "viewersCount", max_viewers as "maxViewers", stream_key as "streamKey", stream_url as "streamUrl", thumbnail, is_recording as "isRecording", is_archived as "isArchived", category, tags, viewer_muted as "viewerMuted", chat_enabled as "chatEnabled", privacy_level as "privacyLevel", created_at as "createdAt", updated_at as "updatedAt", deleted_at as "deletedAt"
      `;
      const values = [
        uuidv4(),
        streamData.title,
        streamData.description,
        streamData.streamerId,
        streamData.communityId,
        streamData.startTime,
        streamData.endTime,
        streamData.status,
        streamData.maxViewers,
        streamData.streamKey,
        streamData.streamUrl,
        streamData.thumbnail,
        streamData.isRecording,
        streamData.isArchived,
        streamData.category,
        streamData.tags,
        streamData.viewerMuted,
        streamData.chatEnabled,
        streamData.privacyLevel
      ];

      const result = await client.query(query, values);
      return result.rows[0];
    } finally {
      client.release();
    }
  }

  async getLiveStreamById(streamId: string): Promise<LiveStream | null> {
    const client = await this.pool.connect();
    try {
      const query = `
        SELECT id, title, description, streamer_id as "streamerId", community_id as "communityId", start_time as "startTime", end_time as "endTime", status, viewers_count as "viewersCount", max_viewers as "maxViewers", stream_key as "streamKey", stream_url as "streamUrl", thumbnail, is_recording as "isRecording", is_archived as "isArchived", category, tags, viewer_muted as "viewerMuted", chat_enabled as "chatEnabled", privacy_level as "privacyLevel", created_at as "createdAt", updated_at as "updatedAt", deleted_at as "deletedAt"
        FROM live_streams
        WHERE id = $1 AND deleted_at IS NULL
      `;
      const result = await client.query(query, [streamId]);
      return result.rows[0] || null;
    } finally {
      client.release();
    }
  }

  async getLiveStreamsByStreamer(streamerId: string): Promise<LiveStream[]> {
    const client = await this.pool.connect();
    try {
      const query = `
        SELECT id, title, description, streamer_id as "streamerId", community_id as "communityId", start_time as "startTime", end_time as "endTime", status, viewers_count as "viewersCount", max_viewers as "maxViewers", stream_key as "streamKey", stream_url as "streamUrl", thumbnail, is_recording as "isRecording", is_archived as "isArchived", category, tags, viewer_muted as "viewerMuted", chat_enabled as "chatEnabled", privacy_level as "privacyLevel", created_at as "createdAt", updated_at as "updatedAt", deleted_at as "deletedAt"
        FROM live_streams
        WHERE streamer_id = $1 AND deleted_at IS NULL
        ORDER BY created_at DESC
      `;
      const result = await client.query(query, [streamerId]);
      return result.rows;
    } finally {
      client.release();
    }
  }

  async getLiveStreamsByCommunity(communityId: string): Promise<LiveStream[]> {
    const client = await this.pool.connect();
    try {
      const query = `
        SELECT id, title, description, streamer_id as "streamerId", community_id as "communityId", start_time as "startTime", end_time as "endTime", status, viewers_count as "viewersCount", max_viewers as "maxViewers", stream_key as "streamKey", stream_url as "streamUrl", thumbnail, is_recording as "isRecording", is_archived as "isArchived", category, tags, viewer_muted as "viewerMuted", chat_enabled as "chatEnabled", privacy_level as "privacyLevel", created_at as "createdAt", updated_at as "updatedAt", deleted_at as "deletedAt"
        FROM live_streams
        WHERE community_id = $1 AND deleted_at IS NULL
        ORDER BY created_at DESC
      `;
      const result = await client.query(query, [communityId]);
      return result.rows;
    } finally {
      client.release();
    }
  }

  async updateLiveStream(streamId: string, streamData: Partial<LiveStream>): Promise<LiveStream | null> {
    const client = await this.pool.connect();
    try {
      // Build dynamic query based on provided fields
      const updateFields: string[] = [];
      const values: any[] = [];
      let valueIndex = 2;

      for (const [key, value] of Object.entries(streamData)) {
        if (key !== 'id' && key !== 'createdAt' && key !== 'updatedAt' && key !== 'viewersCount') {
          updateFields.push(`${key.replace(/([A-Z])/g, '_$1').toLowerCase()} = $${valueIndex}`);
          values.push(value);
          valueIndex++;
        }
      }

      if (updateFields.length === 0) {
        return await this.getLiveStreamById(streamId);
      }

      values.unshift(streamId); // Add streamId as first parameter

      const query = `
        UPDATE live_streams
        SET ${updateFields.join(', ')}, updated_at = NOW()
        WHERE id = $1 AND deleted_at IS NULL
        RETURNING id, title, description, streamer_id as "streamerId", community_id as "communityId", start_time as "startTime", end_time as "endTime", status, viewers_count as "viewersCount", max_viewers as "maxViewers", stream_key as "streamKey", stream_url as "streamUrl", thumbnail, is_recording as "isRecording", is_archived as "isArchived", category, tags, viewer_muted as "viewerMuted", chat_enabled as "chatEnabled", privacy_level as "privacyLevel", created_at as "createdAt", updated_at as "updatedAt", deleted_at as "deletedAt"
      `;

      const result = await client.query(query, values);
      return result.rows[0] || null;
    } finally {
      client.release();
    }
  }

  // Live Stream Viewer methods
  async addLiveStreamViewer(viewerData: Omit<LiveStreamViewer, 'id' | 'createdAt' | 'updatedAt'>): Promise<LiveStreamViewer> {
    const client = await this.pool.connect();
    try {
      const query = `
        INSERT INTO live_stream_viewers (id, stream_id, user_id, joined_at, left_at, is_active, is_moderator, is_banned, ban_reason, ban_until, created_at, updated_at)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, NOW(), NOW())
        ON CONFLICT (stream_id, user_id)
        DO UPDATE SET
          joined_at = EXCLUDED.joined_at,
          left_at = EXCLUDED.left_at,
          is_active = EXCLUDED.is_active,
          is_moderator = EXCLUDED.is_moderator,
          is_banned = EXCLUDED.is_banned,
          ban_reason = EXCLUDED.ban_reason,
          ban_until = EXCLUDED.ban_until,
          updated_at = NOW()
        RETURNING id, stream_id as "streamId", user_id as "userId", joined_at, left_at, is_active as "isActive", is_moderator as "isModerator", is_banned as "isBanned", ban_reason as "banReason", ban_until as "banUntil", created_at as "createdAt", updated_at as "updatedAt"
      `;
      const values = [
        uuidv4(),
        viewerData.streamId,
        viewerData.userId,
        viewerData.joinedAt,
        viewerData.leftAt,
        viewerData.isActive,
        viewerData.isModerator,
        viewerData.isBanned,
        viewerData.banReason,
        viewerData.banUntil
      ];

      const result = await client.query(query, values);
      
      // Update viewers count in live_streams table
      await client.query(`
        UPDATE live_streams 
        SET viewers_count = (
          SELECT COUNT(*) 
          FROM live_stream_viewers 
          WHERE stream_id = $1 AND is_active = true AND is_banned = false
        )
        WHERE id = $1
      `, [viewerData.streamId]);
      
      return result.rows[0];
    } finally {
      client.release();
    }
  }

  async getLiveStreamViewers(streamId: string): Promise<LiveStreamViewer[]> {
    const client = await this.pool.connect();
    try {
      const query = `
        SELECT id, stream_id as "streamId", user_id as "userId", joined_at, left_at, is_active as "isActive", is_moderator as "isModerator", is_banned as "isBanned", ban_reason as "banReason", ban_until as "banUntil", created_at as "createdAt", updated_at as "updatedAt"
        FROM live_stream_viewers
        WHERE stream_id = $1
        ORDER BY joined_at DESC
      `;
      const result = await client.query(query, [streamId]);
      return result.rows;
    } finally {
      client.release();
    }
  }

  // Live Stream Chat Message methods
  async createLiveStreamChatMessage(messageData: Omit<LiveStreamChatMessage, 'id' | 'createdAt' | 'updatedAt'>): Promise<LiveStreamChatMessage> {
    const client = await this.pool.connect();
    try {
      const query = `
        INSERT INTO live_stream_chat_messages (id, stream_id, user_id, message, message_type, is_deleted, is_pinned, parent_id, created_at, updated_at)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW(), NOW())
        RETURNING id, stream_id as "streamId", user_id as "userId", message, message_type as "messageType", is_deleted as "isDeleted", is_pinned as "isPinned", parent_id as "parentId", created_at as "createdAt", updated_at as "updatedAt"
      `;
      const values = [
        uuidv4(),
        messageData.streamId,
        messageData.userId,
        messageData.message,
        messageData.messageType,
        messageData.isDeleted,
        messageData.isPinned,
        messageData.parentId
      ];

      const result = await client.query(query, values);
      return result.rows[0];
    } finally {
      client.release();
    }
  }

  async getLiveStreamChatMessages(streamId: string, limit: number = 50, offset: number = 0): Promise<LiveStreamChatMessage[]> {
    const client = await this.pool.connect();
    try {
      const query = `
        SELECT id, stream_id as "streamId", user_id as "userId", message, message_type as "messageType", is_deleted as "isDeleted", is_pinned as "isPinned", parent_id as "parentId", created_at as "createdAt", updated_at as "updatedAt"
        FROM live_stream_chat_messages
        WHERE stream_id = $1 AND is_deleted = false
        ORDER BY created_at ASC
        LIMIT $2 OFFSET $3
      `;
      const result = await client.query(query, [streamId, limit, offset]);
      return result.rows;
    } finally {
      client.release();
    }
  }

  // Community Event methods
  async createCommunityEvent(eventData: Omit<CommunityEvent, 'id' | 'createdAt' | 'updatedAt' | 'currentAttendees'>): Promise<CommunityEvent> {
    const client = await this.pool.connect();
    try {
      const query = `
        INSERT INTO community_events (id, community_id, title, description, start_time, end_time, timezone, location, location_type, virtual_url, max_attendees, current_attendees, status, is_live, live_stream_id, cover_image, tags, created_at, updated_at)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, 0, $12, $13, $14, $15, $16, NOW(), NOW())
        RETURNING id, community_id as "communityId", title, description, start_time as "startTime", end_time as "endTime", timezone, location, location_type as "locationType", virtual_url as "virtualUrl", max_attendees as "maxAttendees", current_attendees as "currentAttendees", status, is_live as "isLive", live_stream_id as "liveStreamId", cover_image as "coverImage", tags, created_at as "createdAt", updated_at as "updatedAt", deleted_at as "deletedAt"
      `;
      const values = [
        uuidv4(),
        eventData.communityId,
        eventData.title,
        eventData.description,
        eventData.startTime,
        eventData.endTime,
        eventData.timezone,
        eventData.location,
        eventData.locationType,
        eventData.virtualUrl,
        eventData.maxAttendees,
        eventData.status,
        eventData.isLive,
        eventData.liveStreamId,
        eventData.coverImage,
        eventData.tags
      ];

      const result = await client.query(query, values);
      return result.rows[0];
    } finally {
      client.release();
    }
  }

  async getCommunityEventById(eventId: string): Promise<CommunityEvent | null> {
    const client = await this.pool.connect();
    try {
      const query = `
        SELECT id, community_id as "communityId", title, description, start_time as "startTime", end_time as "endTime", timezone, location, location_type as "locationType", virtual_url as "virtualUrl", max_attendees as "maxAttendees", current_attendees as "currentAttendees", status, is_live as "isLive", live_stream_id as "liveStreamId", cover_image as "coverImage", tags, created_at as "createdAt", updated_at as "updatedAt", deleted_at as "deletedAt"
        FROM community_events
        WHERE id = $1 AND deleted_at IS NULL
      `;
      const result = await client.query(query, [eventId]);
      return result.rows[0] || null;
    } finally {
      client.release();
    }
  }

  async getCommunityEventsByCommunity(communityId: string): Promise<CommunityEvent[]> {
    const client = await this.pool.connect();
    try {
      const query = `
        SELECT id, community_id as "communityId", title, description, start_time as "startTime", end_time as "endTime", timezone, location, location_type as "locationType", virtual_url as "virtualUrl", max_attendees as "maxAttendees", current_attendees as "currentAttendees", status, is_live as "isLive", live_stream_id as "liveStreamId", cover_image as "coverImage", tags, created_at as "createdAt", updated_at as "updatedAt", deleted_at as "deletedAt"
        FROM community_events
        WHERE community_id = $1 AND deleted_at IS NULL
        ORDER BY start_time ASC
      `;
      const result = await client.query(query, [communityId]);
      return result.rows;
    } finally {
      client.release();
    }
  }

  // Community Post methods
  async createCommunityPost(postData: Omit<CommunityPost, 'id' | 'createdAt' | 'updatedAt' | 'likesCount' | 'commentsCount' | 'sharesCount'>): Promise<CommunityPost> {
    const client = await this.pool.connect();
    try {
      const query = `
        INSERT INTO community_posts (id, community_id, author_id, title, content, content_type, status, visibility, is_pinned, is_featured, tags, attachments, created_at, updated_at)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, NOW(), NOW())
        RETURNING id, community_id as "communityId", author_id as "authorId", title, content, content_type as "contentType", status, visibility, likes_count as "likesCount", comments_count as "commentsCount", shares_count as "sharesCount", is_pinned as "isPinned", is_featured as "isFeatured", tags, attachments, created_at as "createdAt", updated_at as "updatedAt", deleted_at as "deletedAt"
      `;
      const values = [
        uuidv4(),
        postData.communityId,
        postData.authorId,
        postData.title,
        postData.content,
        postData.contentType,
        postData.status,
        postData.visibility,
        postData.isPinned,
        postData.isFeatured,
        postData.tags,
        postData.attachments
      ];

      const result = await client.query(query, values);
      return result.rows[0];
    } finally {
      client.release();
    }
  }

  async getCommunityPostById(postId: string): Promise<CommunityPost | null> {
    const client = await this.pool.connect();
    try {
      const query = `
        SELECT id, community_id as "communityId", author_id as "authorId", title, content, content_type as "contentType", status, visibility, likes_count as "likesCount", comments_count as "commentsCount", shares_count as "sharesCount", is_pinned as "isPinned", is_featured as "isFeatured", tags, attachments, created_at as "createdAt", updated_at as "updatedAt", deleted_at as "deletedAt"
        FROM community_posts
        WHERE id = $1 AND deleted_at IS NULL
      `;
      const result = await client.query(query, [postId]);
      return result.rows[0] || null;
    } finally {
      client.release();
    }
  }

  async getCommunityPostsByCommunity(communityId: string, limit: number = 20, offset: number = 0): Promise<CommunityPost[]> {
    const client = await this.pool.connect();
    try {
      const query = `
        SELECT id, community_id as "communityId", author_id as "authorId", title, content, content_type as "contentType", status, visibility, likes_count as "likesCount", comments_count as "commentsCount", shares_count as "sharesCount", is_pinned as "isPinned", is_featured as "isFeatured", tags, attachments, created_at as "createdAt", updated_at as "updatedAt", deleted_at as "deletedAt"
        FROM community_posts
        WHERE community_id = $1 AND deleted_at IS NULL AND status = 'published'
        ORDER BY is_pinned DESC, created_at DESC
        LIMIT $2 OFFSET $3
      `;
      const result = await client.query(query, [communityId, limit, offset]);
      return result.rows;
    } finally {
      client.release();
    }
  }

  // Community Moderation methods
  async createCommunityModeration(moderationData: Omit<CommunityModeration, 'id' | 'createdAt' | 'resolvedAt' | 'isResolved'>): Promise<CommunityModeration> {
    const client = await this.pool.connect();
    try {
      const query = `
        INSERT INTO community_moderation (id, community_id, moderator_id, target_user_id, target_type, target_id, action, reason, duration, created_at, resolved_at, is_resolved)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, NOW(), $10, $11)
        RETURNING id, community_id as "communityId", moderator_id as "moderatorId", target_user_id as "targetUserId", target_type as "targetType", target_id as "targetId", action, reason, duration, created_at as "createdAt", resolved_at as "resolvedAt", is_resolved as "isResolved"
      `;
      const values = [
        uuidv4(),
        moderationData.communityId,
        moderationData.moderatorId,
        moderationData.targetUserId,
        moderationData.targetType,
        moderationData.targetId,
        moderationData.action,
        moderationData.reason,
        moderationData.duration,
        null,
        false
      ];

      const result = await client.query(query, values);
      return result.rows[0];
    } finally {
      client.release();
    }
  }

  async getCommunityModerationByCommunity(communityId: string): Promise<CommunityModeration[]> {
    const client = await this.pool.connect();
    try {
      const query = `
        SELECT id, community_id as "communityId", moderator_id as "moderatorId", target_user_id as "targetUserId", target_type as "targetType", target_id as "targetId", action, reason, duration, created_at as "createdAt", resolved_at as "resolvedAt", is_resolved as "isResolved"
        FROM community_moderation
        WHERE community_id = $1
        ORDER BY created_at DESC
      `;
      const result = await client.query(query, [communityId]);
      return result.rows;
    } finally {
      client.release();
    }
  }

  // Community Notification methods
  async createCommunityNotification(notificationData: Omit<CommunityNotification, 'id' | 'createdAt' | 'updatedAt' | 'isRead'>): Promise<CommunityNotification> {
    const client = await this.pool.connect();
    try {
      const query = `
        INSERT INTO community_notifications (id, community_id, user_id, type, title, message, is_read, read_at, action_url, metadata, created_at, updated_at)
        VALUES ($1, $2, $3, $4, $5, $6, false, $7, $8, $9, NOW(), NOW())
        RETURNING id, community_id as "communityId", user_id as "userId", type, title, message, is_read as "isRead", read_at as "readAt", action_url as "actionUrl", metadata, created_at as "createdAt", updated_at as "updatedAt"
      `;
      const values = [
        uuidv4(),
        notificationData.communityId,
        notificationData.userId,
        notificationData.type,
        notificationData.title,
        notificationData.message,
        notificationData.readAt,
        notificationData.actionUrl,
        notificationData.metadata ? JSON.stringify(notificationData.metadata) : null
      ];

      const result = await client.query(query, values);
      return result.rows[0];
    } finally {
      client.release();
    }
  }

  async getCommunityNotificationsByUser(userId: string, limit: number = 20, offset: number = 0): Promise<CommunityNotification[]> {
    const client = await this.pool.connect();
    try {
      const query = `
        SELECT id, community_id as "communityId", user_id as "userId", type, title, message, is_read as "isRead", read_at as "readAt", action_url as "actionUrl", metadata, created_at as "createdAt", updated_at as "updatedAt"
        FROM community_notifications
        WHERE user_id = $1
        ORDER BY created_at DESC
        LIMIT $2 OFFSET $3
      `;
      const result = await client.query(query, [userId, limit, offset]);
      return result.rows;
    } finally {
      client.release();
    }
  }

  async markCommunityNotificationAsRead(notificationId: string): Promise<CommunityNotification | null> {
    const client = await this.pool.connect();
    try {
      const query = `
        UPDATE community_notifications
        SET is_read = true, read_at = NOW(), updated_at = NOW()
        WHERE id = $1
        RETURNING id, community_id as "communityId", user_id as "userId", type, title, message, is_read as "isRead", read_at as "readAt", action_url as "actionUrl", metadata, created_at as "createdAt", updated_at as "updatedAt"
      `;
      const result = await client.query(query, [notificationId]);
      return result.rows[0] || null;
    } finally {
      client.release();
    }
  }
}