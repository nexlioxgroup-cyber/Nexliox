import { CommunityRepository } from "../../domain/repositories/CommunityRepository";
import {
  Community,
  CommunityMember,
  CommunityTransaction,
  LiveSession,
  LiveChat,
  PostFlair,
  Post,
  AutomoderatorRule,
  AuditLog,
  Election,
  ElectionCandidate,
  ElectionVote,
  HelpCircle,
  HelpCircleRequest,
  RotatingInteractionMode,
  SeasonalTheme,
  SurpriseEvent,
  CommunityFeatureDrop,
  CommunityFeatureDropParticipant,
} from "../../domain/models/Community";
import { BaseRepository } from "./BaseRepository";
import { Pool } from "pg";
import { v4 as uuidv4 } from "uuid";
import { withSpan } from "../../utils/tracing";

export class PostgresCommunityRepository
  extends BaseRepository
  implements CommunityRepository
{
  constructor(db: Pool) {
    super(db);
  }

  async createCommunity(
    community: Omit<Community, "id" | "createdAt" | "updatedAt">,
  ): Promise<Community> {
    return withSpan("PostgresCommunityRepository.createCommunity", async () => {
      const id = uuidv4();
      const now = new Date();

      const query = `
        INSERT INTO communities (id, name, description, type, join_fee, currency, status, owner_id, created_at, updated_at)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
        RETURNING *
      `;

      const params = [
        id,
        community.name,
        community.description,
        community.type,
        community.joinFee,
        community.currency,
        community.status,
        community.ownerId,
        now,
        now,
      ];

      const result = await this.query(query, params);
      return result.rows[0];
    });
  }

  async getCommunityById(id: string): Promise<Community | null> {
    return withSpan(
      "PostgresCommunityRepository.getCommunityById",
      async () => {
        const query =
          "SELECT * FROM communities WHERE id = $1 AND deleted_at IS NULL";
        return this.findOne<Community>(query, [id]);
      },
    );
  }

  async updateCommunity(
    id: string,
    community: Partial<Community>,
  ): Promise<Community> {
    return withSpan("PostgresCommunityRepository.updateCommunity", async () => {
      const updates: string[] = [];
      const params: any[] = [];
      let paramCount = 1;

      // Build dynamic update query
      Object.keys(community).forEach((key) => {
        if (key !== "id" && key !== "createdAt") {
          updates.push(`${key} = $${paramCount}`);
          params.push((community as any)[key]);
          paramCount++;
        }
      });

      // Always update the updated_at timestamp
      updates.push(`updated_at = $${paramCount}`);
      params.push(new Date());
      params.push(id); // for WHERE clause

      const query = `
        UPDATE communities
        SET ${updates.join(", ")}
        WHERE id = $${paramCount + 1} AND deleted_at IS NULL
        RETURNING *
      `;

      const result = await this.query(query, params);
      if (result.rows.length === 0) {
        throw new Error(`Community with id ${id} not found`);
      }
      return result.rows[0];
    });
  }

  async deleteCommunity(id: string): Promise<boolean> {
    return withSpan("PostgresCommunityRepository.deleteCommunity", async () => {
      const query = `
        UPDATE communities
        SET deleted_at = $1
        WHERE id = $2 AND deleted_at IS NULL
      `;
      const result = await this.query(query, [new Date(), id]);
      return (result.rowCount || 0) > 0;
    });
  }

  async getCommunitiesByOwner(ownerId: string): Promise<Community[]> {
    return withSpan(
      "PostgresCommunityRepository.getCommunitiesByOwner",
      async () => {
        const query =
          "SELECT * FROM communities WHERE owner_id = $1 AND deleted_at IS NULL ORDER BY created_at DESC";
        return this.findMany<Community>(query, [ownerId]);
      },
    );
  }

  async searchCommunities(
    query: string,
    limit: number,
    offset: number,
  ): Promise<Community[]> {
    return withSpan(
      "PostgresCommunityRepository.searchCommunities",
      async () => {
        const dbQuery = `
        SELECT * FROM communities
        WHERE name ILIKE $1 AND deleted_at IS NULL
        ORDER BY created_at DESC
        LIMIT $2 OFFSET $3
      `;
        return this.findMany<Community>(dbQuery, [`%${query}%`, limit, offset]);
      },
    );
  }

  async addMember(
    member: Omit<CommunityMember, "id" | "joinedAt">,
  ): Promise<CommunityMember> {
    return withSpan("PostgresCommunityRepository.addMember", async () => {
      const id = uuidv4();
      const now = new Date();

      const query = `
        INSERT INTO community_members (id, community_id, user_id, role, joined_at)
        VALUES ($1, $2, $3, $4, $5)
        RETURNING *
      `;

      const params = [id, member.communityId, member.userId, member.role, now];

      const result = await this.query(query, params);
      return result.rows[0];
    });
  }

  async removeMember(communityId: string, userId: string): Promise<boolean> {
    return withSpan("PostgresCommunityRepository.removeMember", async () => {
      const query = `
        UPDATE community_members
        SET left_at = $1
        WHERE community_id = $2 AND user_id = $3 AND left_at IS NULL
      `;
      const result = await this.query(query, [new Date(), communityId, userId]);
      return (result.rowCount || 0) > 0;
    });
  }

  async getMembers(
    communityId: string,
    limit: number,
    offset: number,
  ): Promise<CommunityMember[]> {
    return withSpan("PostgresCommunityRepository.getMembers", async () => {
      const query = `
        SELECT * FROM community_members
        WHERE community_id = $1 AND left_at IS NULL
        ORDER BY joined_at DESC
        LIMIT $2 OFFSET $3
      `;
      return this.findMany<CommunityMember>(query, [
        communityId,
        limit,
        offset,
      ]);
    });
  }

  async isMember(communityId: string, userId: string): Promise<boolean> {
    return withSpan("PostgresCommunityRepository.isMember", async () => {
      const query = `
        SELECT 1 FROM community_members
        WHERE community_id = $1 AND user_id = $2 AND left_at IS NULL
      `;
      const result = await this.query(query, [communityId, userId]);
      return result.rows.length > 0;
    });
  }

  async getMemberRole(
    communityId: string,
    userId: string,
  ): Promise<CommunityMember["role"] | null> {
    return withSpan("PostgresCommunityRepository.getMemberRole", async () => {
      const query = `
        SELECT role FROM community_members
        WHERE community_id = $1 AND user_id = $2 AND left_at IS NULL
      `;
      const result = await this.findOne<{ role: CommunityMember["role"] }>(
        query,
        [communityId, userId],
      );
      return result ? result.role : null;
    });
  }

  async createTransaction(
    transaction: Omit<CommunityTransaction, "id" | "createdAt" | "updatedAt">,
  ): Promise<CommunityTransaction> {
    return withSpan(
      "PostgresCommunityRepository.createTransaction",
      async () => {
        const id = uuidv4();
        const now = new Date();

        const query = `
        INSERT INTO community_transactions (id, community_id, user_id, amount, platform_cut, status, created_at, updated_at)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
        RETURNING *
      `;

        const params = [
          id,
          transaction.communityId,
          transaction.userId,
          transaction.amount,
          transaction.platformCut,
          transaction.status,
          now,
          now,
        ];

        const result = await this.query(query, params);
        return result.rows[0];
      },
    );
  }

  async getTransactionById(id: string): Promise<CommunityTransaction | null> {
    return withSpan(
      "PostgresCommunityRepository.getTransactionById",
      async () => {
        const query = "SELECT * FROM community_transactions WHERE id = $1";
        return this.findOne<CommunityTransaction>(query, [id]);
      },
    );
  }

  async getTransactionsByCommunity(
    communityId: string,
    limit: number,
    offset: number,
  ): Promise<CommunityTransaction[]> {
    return withSpan(
      "PostgresCommunityRepository.getTransactionsByCommunity",
      async () => {
        const query = `
        SELECT * FROM community_transactions
        WHERE community_id = $1
        ORDER BY created_at DESC
        LIMIT $2 OFFSET $3
      `;
        return this.findMany<CommunityTransaction>(query, [
          communityId,
          limit,
          offset,
        ]);
      },
    );
  }

  async getTransactionsByUser(
    userId: string,
    limit: number,
    offset: number,
  ): Promise<CommunityTransaction[]> {
    return withSpan(
      "PostgresCommunityRepository.getTransactionsByUser",
      async () => {
        const query = `
        SELECT * FROM community_transactions
        WHERE user_id = $1
        ORDER BY created_at DESC
        LIMIT $2 OFFSET $3
      `;
        return this.findMany<CommunityTransaction>(query, [
          userId,
          limit,
          offset,
        ]);
      },
    );
  }

  async updateTransaction(
    id: string,
    updates: Partial<CommunityTransaction>,
  ): Promise<CommunityTransaction> {
    return withSpan(
      "PostgresCommunityRepository.updateTransaction",
      async () => {
        const updateFields: string[] = [];
        const params: any[] = [];
        let paramCount = 1;

        // Build dynamic update query
        Object.keys(updates).forEach((key) => {
          if (key !== "id" && key !== "createdAt") {
            updateFields.push(`${key} = $${paramCount}`);
            params.push((updates as any)[key]);
            paramCount++;
          }
        });

        // Always update the updated_at timestamp
        updateFields.push(`updated_at = $${paramCount}`);
        params.push(new Date());
        params.push(id); // for WHERE clause

        const query = `
        UPDATE community_transactions
        SET ${updateFields.join(", ")}
        WHERE id = $${paramCount + 1}
        RETURNING *
      `;

        const result = await this.query(query, params);
        if (result.rows.length === 0) {
          throw new Error(`Transaction with id ${id} not found`);
        }
        return result.rows[0];
      },
    );
  }

  async createLiveSession(
    session: Omit<LiveSession, "id" | "createdAt" | "updatedAt">,
  ): Promise<LiveSession> {
    return withSpan(
      "PostgresCommunityRepository.createLiveSession",
      async () => {
        const id = uuidv4();
        const now = new Date();

        const query = `
        INSERT INTO live_sessions (id, community_id, state, recording_ref, started_at, ended_at, duration_seconds, auto_refunded, created_at, updated_at)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
        RETURNING *
      `;

        // Calculate duration if both startedAt and endedAt are provided
        let durationSeconds: number | null = null;
        if (session.startedAt && session.endedAt) {
          durationSeconds = Math.floor(
            (session.endedAt.getTime() - session.startedAt.getTime()) / 1000,
          );
        }

        const params = [
          id,
          session.communityId,
          session.state,
          session.recordingRef,
          session.startedAt,
          session.endedAt,
          durationSeconds,
          session.autoRefunded || false,
          now,
          now,
        ];

        const result = await this.query(query, params);
        return result.rows[0];
      },
    );
  }

  async getLiveSessionById(id: string): Promise<LiveSession | null> {
    return withSpan(
      "PostgresCommunityRepository.getLiveSessionById",
      async () => {
        const query = "SELECT * FROM live_sessions WHERE id = $1";
        return this.findOne<LiveSession>(query, [id]);
      },
    );
  }

  async updateLiveSession(
    id: string,
    session: Partial<LiveSession>,
  ): Promise<LiveSession> {
    return withSpan(
      "PostgresCommunityRepository.updateLiveSession",
      async () => {
        const updateFields: string[] = [];
        const params: any[] = [];
        let paramCount = 1;

        // Build dynamic update query
        Object.keys(session).forEach((key) => {
          if (key !== "id" && key !== "createdAt") {
            updateFields.push(`${key} = $${paramCount}`);
            params.push((session as any)[key]);
            paramCount++;
          }
        });

        // Always update the updated_at timestamp
        updateFields.push(`updated_at = $${paramCount}`);
        params.push(new Date());
        params.push(id); // for WHERE clause

        const query = `
        UPDATE live_sessions
        SET ${updateFields.join(", ")}
        WHERE id = $${paramCount + 1}
        RETURNING *
      `;

        const result = await this.query(query, params);
        if (result.rows.length === 0) {
          throw new Error(`Live session with id ${id} not found`);
        }
        return result.rows[0];
      },
    );
  }

  async getLiveSessionsByCommunity(
    communityId: string,
    limit: number,
    offset: number,
  ): Promise<LiveSession[]> {
    return withSpan(
      "PostgresCommunityRepository.getLiveSessionsByCommunity",
      async () => {
        const query = `
        SELECT * FROM live_sessions
        WHERE community_id = $1
        ORDER BY created_at DESC
        LIMIT $2 OFFSET $3
      `;
        return this.findMany<LiveSession>(query, [communityId, limit, offset]);
      },
    );
  }

  async getActiveLiveSessions(
    limit: number,
    offset: number,
  ): Promise<LiveSession[]> {
    return withSpan(
      "PostgresCommunityRepository.getActiveLiveSessions",
      async () => {
        const query = `
        SELECT * FROM live_sessions
        WHERE state = 'started' AND ended_at IS NULL
        ORDER BY started_at DESC
        LIMIT $1 OFFSET $2
      `;
        return this.findMany<LiveSession>(query, [limit, offset]);
      },
    );
  }

  async addChatMessage(
    chat: Omit<LiveChat, "id" | "timestamp">,
  ): Promise<LiveChat> {
    return withSpan("PostgresCommunityRepository.addChatMessage", async () => {
      const id = uuidv4();
      const now = new Date();

      const query = `
        INSERT INTO live_chat (id, session_id, user_id, message, moderation_flag, timestamp)
        VALUES ($1, $2, $3, $4, $5, $6)
        RETURNING *
      `;

      const params = [
        id,
        chat.sessionId,
        chat.userId,
        chat.message,
        chat.moderationFlag,
        now,
      ];

      const result = await this.query(query, params);
      return result.rows[0];
    });
  }

  async getChatMessages(
    sessionId: string,
    limit: number,
    offset: number,
  ): Promise<LiveChat[]> {
    return withSpan("PostgresCommunityRepository.getChatMessages", async () => {
      const query = `
        SELECT * FROM live_chat
        WHERE session_id = $1
        ORDER BY timestamp ASC
        LIMIT $2 OFFSET $3
      `;
      return this.findMany<LiveChat>(query, [sessionId, limit, offset]);
    });
  }

  async moderateChatMessage(id: string, flag: boolean): Promise<LiveChat> {
    return withSpan(
      "PostgresCommunityRepository.moderateChatMessage",
      async () => {
        const query = `
        UPDATE live_chat
        SET moderation_flag = $1, timestamp = timestamp
        WHERE id = $2
        RETURNING *
      `;
        const params = [flag, id];
        const result = await this.query(query, params);
        if (result.rows.length === 0) {
          throw new Error(`Chat message with id ${id} not found`);
        }
        return result.rows[0];
      },
    );
  }

  async findMembershipsExpiringSoon(days: number): Promise<CommunityMember[]> {
    return withSpan(
      "PostgresCommunityRepository.findMembershipsExpiringSoon",
      async () => {
        const query = `
        SELECT * FROM community_members
        WHERE expires_at IS NOT NULL 
        AND expires_at <= NOW() + INTERVAL '${days} days'
        AND left_at IS NULL
        ORDER BY expires_at ASC
      `;
        return this.findMany<CommunityMember>(query);
      },
    );
  }

  async findExpiredMemberships(): Promise<CommunityMember[]> {
    return withSpan(
      "PostgresCommunityRepository.findExpiredMemberships",
      async () => {
        const query = `
        SELECT * FROM community_members
        WHERE expires_at IS NOT NULL 
        AND expires_at <= NOW()
        AND left_at IS NULL
        ORDER BY expires_at ASC
      `;
        return this.findMany<CommunityMember>(query);
      },
    );
  }

  async updateMember(
    memberId: string,
    updates: Partial<CommunityMember>,
  ): Promise<CommunityMember> {
    return withSpan("PostgresCommunityRepository.updateMember", async () => {
      const updateFields: string[] = [];
      const params: any[] = [];
      let paramCount = 1;

      // Build dynamic update query
      Object.keys(updates).forEach((key) => {
        if (key !== "id" && key !== "joinedAt") {
          updateFields.push(`${key} = $${paramCount}`);
          params.push((updates as any)[key]);
          paramCount++;
        }
      });

      // Always update the updated_at timestamp if it exists
      if (updates.leftAt || updates.expiresAt) {
        updateFields.push(`updated_at = $${paramCount}`);
        params.push(new Date());
        paramCount++;
      }

      params.push(memberId); // for WHERE clause

      const query = `
        UPDATE community_members
        SET ${updateFields.join(", ")}
        WHERE id = $${paramCount}
        RETURNING *
      `;

      const result = await this.query(query, params);
      if (result.rows.length === 0) {
        throw new Error(`Community member with id ${memberId} not found`);
      }
      return result.rows[0];
    });
  }

  async findEndedLiveSessionsWithoutRecording(): Promise<LiveSession[]> {
    return withSpan(
      "PostgresCommunityRepository.findEndedLiveSessionsWithoutRecording",
      async () => {
        const query = `
        SELECT * FROM live_sessions
        WHERE state = 'ended' 
        AND recording_ref IS NULL
        AND ended_at <= NOW() - INTERVAL '1 hour'
        ORDER BY ended_at ASC
      `;
        return this.findMany<LiveSession>(query);
      },
    );
  }

  async findLiveSessionsForMetrics(since: Date): Promise<LiveSession[]> {
    return withSpan(
      "PostgresCommunityRepository.findLiveSessionsForMetrics",
      async () => {
        const query = `
        SELECT * FROM live_sessions
        WHERE (started_at >= $1 OR ended_at >= $1)
        ORDER BY started_at DESC
      `;
        return this.findMany<LiveSession>(query, [since]);
      },
    );
  }

  async findExpiredRecordings(expirationDate: Date): Promise<LiveSession[]> {
    return withSpan(
      "PostgresCommunityRepository.findExpiredRecordings",
      async () => {
        const query = `
        SELECT * FROM live_sessions
        WHERE ended_at <= $1
        AND recording_ref IS NOT NULL
        AND state = 'ended'
        ORDER BY ended_at ASC
      `;
        return this.findMany<LiveSession>(query, [expirationDate]);
      },
    );
  }

  // Post flair operations
  async createPostFlair(
    flair: Omit<PostFlair, "id" | "createdAt" | "updatedAt">,
  ): Promise<PostFlair> {
    return withSpan("PostgresCommunityRepository.createPostFlair", async () => {
      const id = uuidv4();
      const now = new Date();

      const query = `
        INSERT INTO post_flairs (id, community_id, name, color, icon, created_at, updated_at)
        VALUES ($1, $2, $3, $4, $5, $6, $7)
        RETURNING *
      `;

      const params = [
        id,
        flair.communityId,
        flair.name,
        flair.color,
        flair.icon,
        now,
        now,
      ];

      const result = await this.query(query, params);
      return result.rows[0];
    });
  }

  async getPostFlairById(id: string): Promise<PostFlair | null> {
    return withSpan(
      "PostgresCommunityRepository.getPostFlairById",
      async () => {
        const query = "SELECT * FROM post_flairs WHERE id = $1";
        return this.findOne<PostFlair>(query, [id]);
      },
    );
  }

  async getPostFlairsByCommunity(communityId: string): Promise<PostFlair[]> {
    return withSpan(
      "PostgresCommunityRepository.getPostFlairsByCommunity",
      async () => {
        const query =
          "SELECT * FROM post_flairs WHERE community_id = $1 ORDER BY created_at DESC";
        return this.findMany<PostFlair>(query, [communityId]);
      },
    );
  }

  async updatePostFlair(
    id: string,
    flair: Partial<PostFlair>,
  ): Promise<PostFlair> {
    return withSpan("PostgresCommunityRepository.updatePostFlair", async () => {
      const updateFields: string[] = [];
      const params: any[] = [];
      let paramCount = 1;

      // Build dynamic update query
      Object.keys(flair).forEach((key) => {
        if (key !== "id" && key !== "createdAt") {
          updateFields.push(`${key} = $${paramCount}`);
          params.push((flair as any)[key]);
          paramCount++;
        }
      });

      // Always update the updated_at timestamp
      updateFields.push(`updated_at = $${paramCount}`);
      params.push(new Date());
      params.push(id); // for WHERE clause

      const query = `
        UPDATE post_flairs
        SET ${updateFields.join(", ")}
        WHERE id = $${paramCount + 1}
        RETURNING *
      `;

      const result = await this.query(query, params);
      if (result.rows.length === 0) {
        throw new Error(`Post flair with id ${id} not found`);
      }
      return result.rows[0];
    });
  }

  async deletePostFlair(id: string): Promise<boolean> {
    return withSpan("PostgresCommunityRepository.deletePostFlair", async () => {
      const query = "DELETE FROM post_flairs WHERE id = $1";
      const result = await this.query(query, [id]);
      return (result.rowCount || 0) > 0;
    });
  }

  // Post operations
  async createPost(
    post: Omit<Post, "id" | "createdAt" | "updatedAt">,
  ): Promise<Post> {
    return withSpan("PostgresCommunityRepository.createPost", async () => {
      const id = uuidv4();
      const now = new Date();

      const query = `
        INSERT INTO posts (id, community_id, user_id, title, content, content_type, flair_id, is_exclusive, created_at, updated_at)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
        RETURNING *
      `;

      const params = [
        id,
        post.communityId,
        post.userId,
        post.title,
        post.content,
        post.contentType,
        post.flairId,
        post.isExclusive,
        now,
        now,
      ];

      const result = await this.query(query, params);
      return result.rows[0];
    });
  }

  async getPostById(id: string): Promise<Post | null> {
    return withSpan("PostgresCommunityRepository.getPostById", async () => {
      const query = "SELECT * FROM posts WHERE id = $1";
      return this.findOne<Post>(query, [id]);
    });
  }

  async getPostsByCommunity(
    communityId: string,
    limit: number,
    offset: number,
  ): Promise<Post[]> {
    return withSpan(
      "PostgresCommunityRepository.getPostsByCommunity",
      async () => {
        const query = `
        SELECT * FROM posts 
        WHERE community_id = $1 
        ORDER BY created_at DESC
        LIMIT $2 OFFSET $3
      `;
        return this.findMany<Post>(query, [communityId, limit, offset]);
      },
    );
  }

  async getExclusivePostsByCommunity(
    communityId: string,
    limit: number,
    offset: number,
  ): Promise<Post[]> {
    return withSpan(
      "PostgresCommunityRepository.getExclusivePostsByCommunity",
      async () => {
        const query = `
        SELECT * FROM posts 
        WHERE community_id = $1 AND is_exclusive = true
        ORDER BY created_at DESC
        LIMIT $2 OFFSET $3
      `;
        return this.findMany<Post>(query, [communityId, limit, offset]);
      },
    );
  }

  async updatePost(id: string, post: Partial<Post>): Promise<Post> {
    return withSpan("PostgresCommunityRepository.updatePost", async () => {
      const updateFields: string[] = [];
      const params: any[] = [];
      let paramCount = 1;

      // Build dynamic update query
      Object.keys(post).forEach((key) => {
        if (key !== "id" && key !== "createdAt") {
          updateFields.push(`${key} = $${paramCount}`);
          params.push((post as any)[key]);
          paramCount++;
        }
      });

      // Always update the updated_at timestamp
      updateFields.push(`updated_at = $${paramCount}`);
      params.push(new Date());
      params.push(id); // for WHERE clause

      const query = `
        UPDATE posts
        SET ${updateFields.join(", ")}
        WHERE id = $${paramCount + 1}
        RETURNING *
      `;

      const result = await this.query(query, params);
      if (result.rows.length === 0) {
        throw new Error(`Post with id ${id} not found`);
      }
      return result.rows[0];
    });
  }

  async deletePost(id: string): Promise<boolean> {
    return withSpan("PostgresCommunityRepository.deletePost", async () => {
      const query = "DELETE FROM posts WHERE id = $1";
      const result = await this.query(query, [id]);
      return (result.rowCount || 0) > 0;
    });
  }

  // Automoderator rule operations
  async createAutomoderatorRule(
    rule: Omit<AutomoderatorRule, "id" | "createdAt" | "updatedAt">,
  ): Promise<AutomoderatorRule> {
    return withSpan(
      "PostgresCommunityRepository.createAutomoderatorRule",
      async () => {
        const id = uuidv4();
        const now = new Date();

        const query = `
        INSERT INTO automoderator_rules (id, community_id, pattern, action, severity, is_active, created_at, updated_at)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
        RETURNING *
      `;

        const params = [
          id,
          rule.communityId,
          rule.pattern,
          rule.action,
          rule.severity,
          rule.isActive,
          now,
          now,
        ];

        const result = await this.query(query, params);
        return result.rows[0];
      },
    );
  }

  async getAutomoderatorRuleById(
    id: string,
  ): Promise<AutomoderatorRule | null> {
    return withSpan(
      "PostgresCommunityRepository.getAutomoderatorRuleById",
      async () => {
        const query = "SELECT * FROM automoderator_rules WHERE id = $1";
        return this.findOne<AutomoderatorRule>(query, [id]);
      },
    );
  }

  async getAutomoderatorRulesByCommunity(
    communityId: string,
  ): Promise<AutomoderatorRule[]> {
    return withSpan(
      "PostgresCommunityRepository.getAutomoderatorRulesByCommunity",
      async () => {
        const query =
          "SELECT * FROM automoderator_rules WHERE community_id = $1 AND is_active = true ORDER BY severity DESC, created_at DESC";
        return this.findMany<AutomoderatorRule>(query, [communityId]);
      },
    );
  }

  async updateAutomoderatorRule(
    id: string,
    rule: Partial<AutomoderatorRule>,
  ): Promise<AutomoderatorRule> {
    return withSpan(
      "PostgresCommunityRepository.updateAutomoderatorRule",
      async () => {
        const updateFields: string[] = [];
        const params: any[] = [];
        let paramCount = 1;

        // Build dynamic update query
        Object.keys(rule).forEach((key) => {
          if (key !== "id" && key !== "createdAt") {
            updateFields.push(`${key} = $${paramCount}`);
            params.push((rule as any)[key]);
            paramCount++;
          }
        });

        // Always update the updated_at timestamp
        updateFields.push(`updated_at = $${paramCount}`);
        params.push(new Date());
        params.push(id); // for WHERE clause

        const query = `
        UPDATE automoderator_rules
        SET ${updateFields.join(", ")}
        WHERE id = $${paramCount + 1}
        RETURNING *
      `;

        const result = await this.query(query, params);
        if (result.rows.length === 0) {
          throw new Error(`Automoderator rule with id ${id} not found`);
        }
        return result.rows[0];
      },
    );
  }

  async deleteAutomoderatorRule(id: string): Promise<boolean> {
    return withSpan(
      "PostgresCommunityRepository.deleteAutomoderatorRule",
      async () => {
        const query = "DELETE FROM automoderator_rules WHERE id = $1";
        const result = await this.query(query, [id]);
        return (result.rowCount || 0) > 0;
      },
    );
  }

  // Methods for automoderation
  async applyAutomoderatorRules(
    content: string,
    communityId: string,
  ): Promise<{ isFlagged: boolean; matchedRules: string[] }> {
    return withSpan(
      "PostgresCommunityRepository.applyAutomoderatorRules",
      async () => {
        // Get active automoderator rules for the community
        const rules = await this.getAutomoderatorRulesByCommunity(communityId);

        const matchedRules: string[] = [];
        let isFlagged = false;

        // Apply each rule to the content
        for (const rule of rules) {
          // Simple pattern matching (in a real implementation, this would be more sophisticated)
          const pattern = new RegExp(rule.pattern, "gi");
          if (pattern.test(content)) {
            matchedRules.push(rule.id);
            isFlagged = true;

            // If the action is 'ban', we might want to stop processing further rules
            if (rule.action === "ban") {
              break;
            }
          }
        }

        return { isFlagged, matchedRules };
      },
    );
  }

  sanitizeChatMessage(message: string): string {
    // Basic sanitization to prevent XSS and other issues
    return message
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/&/g, "&amp;")
      .trim();
  }

  // Analytics methods
  async getCommunityMemberCount(communityId: string): Promise<number> {
    return withSpan(
      "PostgresCommunityRepository.getCommunityMemberCount",
      async () => {
        const query =
          "SELECT COUNT(*) as count FROM community_members WHERE community_id = $1 AND left_at IS NULL";
        const result = await this.findOne<{ count: string }>(query, [
          communityId,
        ]);
        return result ? parseInt(result.count, 10) : 0;
      },
    );
  }

  async getActiveLiveSessionCount(communityId: string): Promise<number> {
    return withSpan(
      "PostgresCommunityRepository.getActiveLiveSessionCount",
      async () => {
        const query =
          "SELECT COUNT(*) as count FROM live_sessions WHERE community_id = $1 AND state = $2";
        const result = await this.findOne<{ count: string }>(query, [
          communityId,
          "started",
        ]);
        return result ? parseInt(result.count, 10) : 0;
      },
    );
  }

  async getTotalLiveSessions(communityId: string): Promise<number> {
    return withSpan(
      "PostgresCommunityRepository.getTotalLiveSessions",
      async () => {
        const query =
          "SELECT COUNT(*) as count FROM live_sessions WHERE community_id = $1";
        const result = await this.findOne<{ count: string }>(query, [
          communityId,
        ]);
        return result ? parseInt(result.count, 10) : 0;
      },
    );
  }

  async getTotalRevenue(communityId: string): Promise<number> {
    return withSpan("PostgresCommunityRepository.getTotalRevenue", async () => {
      const query =
        "SELECT COALESCE(SUM(amount), 0) as total FROM community_transactions WHERE community_id = $1 AND status = $2";
      const result = await this.findOne<{ total: string }>(query, [
        communityId,
        "completed",
      ]);
      return result ? parseFloat(result.total) : 0;
    });
  }

  async getTopCommunitiesByMemberCount(
    limit: number,
  ): Promise<{ communityId: string; name: string; memberCount: number }[]> {
    return withSpan(
      "PostgresCommunityRepository.getTopCommunitiesByMemberCount",
      async () => {
        const query = `
        SELECT c.id as community_id, c.name, COUNT(cm.id) as member_count
        FROM communities c
        LEFT JOIN community_members cm ON c.id = cm.community_id AND cm.left_at IS NULL
        WHERE c.deleted_at IS NULL
        GROUP BY c.id, c.name
        ORDER BY member_count DESC
        LIMIT $1
      `;
        const result = await this.findMany<{
          community_id: string;
          name: string;
          member_count: number;
        }>(query, [limit]);
        return result.map((row) => ({
          communityId: row.community_id,
          name: row.name,
          memberCount: row.member_count,
        }));
      },
    );
  }

  async getTopCommunitiesByActivityScore(
    limit: number,
  ): Promise<{ communityId: string; name: string; activityScore: number }[]> {
    return withSpan(
      "PostgresCommunityRepository.getTopCommunitiesByActivityScore",
      async () => {
        // Activity score is calculated based on the number of live sessions and posts
        const query = `
        SELECT 
          c.id as community_id, 
          c.name, 
          COALESCE(ls.session_count, 0) + COALESCE(p.post_count, 0) as activity_score
        FROM communities c
        LEFT JOIN (
          SELECT community_id, COUNT(*) as session_count
          FROM live_sessions
          GROUP BY community_id
        ) ls ON c.id = ls.community_id
        LEFT JOIN (
          SELECT community_id, COUNT(*) as post_count
          FROM posts
          GROUP BY community_id
        ) p ON c.id = p.community_id
        WHERE c.deleted_at IS NULL
        ORDER BY activity_score DESC
        LIMIT $1
      `;
        const result = await this.findMany<{
          community_id: string;
          name: string;
          activity_score: number;
        }>(query, [limit]);
        return result.map((row) => ({
          communityId: row.community_id,
          name: row.name,
          activityScore: row.activity_score,
        }));
      },
    );
  }

  // Audit log methods for DSR support
  async createAuditLog(
    log: Omit<AuditLog, "id" | "createdAt">,
  ): Promise<AuditLog> {
    return withSpan("PostgresCommunityRepository.createAuditLog", async () => {
      const id = uuidv4();
      const now = new Date();

      const query = `
        INSERT INTO audit_logs (id, user_id, action, resource_type, resource_id, details, ip_address, user_agent, created_at)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
        RETURNING *
      `;

      const params = [
        id,
        log.userId,
        log.action,
        log.resourceType,
        log.resourceId,
        log.details,
        log.ipAddress,
        log.userAgent,
        now,
      ];

      const result = await this.query(query, params);
      return result.rows[0];
    });
  }

  async getAuditLogsByUser(
    userId: string,
    limit: number,
    offset: number,
  ): Promise<AuditLog[]> {
    return withSpan(
      "PostgresCommunityRepository.getAuditLogsByUser",
      async () => {
        const query = `
        SELECT * FROM audit_logs
        WHERE user_id = $1
        ORDER BY created_at DESC
        LIMIT $2 OFFSET $3
      `;
        return this.findMany<AuditLog>(query, [userId, limit, offset]);
      },
    );
  }

  async redactUserData(userId: string): Promise<void> {
    return withSpan("PostgresCommunityRepository.redactUserData", async () => {
      // Redact user data from communities (change owner to system)
      await this.query(
        "UPDATE communities SET owner_id = $1, name = $2, description = $3 WHERE owner_id = $4",
        ["system", "[REDACTED]", "[REDACTED]", userId],
      );

      // Redact user data from community members
      await this.query(
        "UPDATE community_members SET user_id = $1 WHERE user_id = $2",
        ["redacted-" + userId, userId],
      );

      // Redact user data from community transactions
      await this.query(
        "UPDATE community_transactions SET user_id = $1 WHERE user_id = $2",
        ["redacted-" + userId, userId],
      );

      // Redact user data from live sessions
      await this.query(
        "UPDATE live_sessions SET community_id = $1 WHERE community_id IN (SELECT id FROM communities WHERE owner_id = $2)",
        ["redacted-community-" + userId, userId],
      );

      // Redact user data from live chat
      await this.query(
        "UPDATE live_chat SET user_id = $1, message = $2 WHERE user_id = $3",
        ["redacted-" + userId, "[REDACTED]", userId],
      );

      // Redact user data from posts
      await this.query(
        "UPDATE posts SET user_id = $1, title = $2, content = $3 WHERE user_id = $4",
        ["redacted-" + userId, "[REDACTED]", "[REDACTED]", userId],
      );

      // Redact user data from post flairs
      await this.query(
        "UPDATE post_flairs SET name = $1, icon = $2 WHERE community_id IN (SELECT id FROM communities WHERE owner_id = $3)",
        ["[REDACTED]", null, userId],
      );

      // Redact user data from automoderator rules
      await this.query(
        "UPDATE automoderator_rules SET pattern = $1 WHERE community_id IN (SELECT id FROM communities WHERE owner_id = $2)",
        ["[REDACTED]", userId],
      );
    });
  }

  // Election methods
  async createElection(election: Omit<Election, 'id' | 'createdAt' | 'updatedAt' | 'candidates'>): Promise<Election> {
    return withSpan("PostgresCommunityRepository.createElection", async () => {
      const id = uuidv4();
      const now = new Date();

      const query = `
        INSERT INTO elections (id, community_id, title, description, status, start_date, end_date, created_at, updated_at)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
        RETURNING *
      `;

      const params = [
        id,
        election.communityId,
        election.title,
        election.description,
        election.status,
        election.startDate,
        election.endDate,
        now,
        now,
      ];

      const result = await this.query(query, params);
      return result.rows[0];
    });
  }

  async getElectionById(id: string): Promise<Election | null> {
    return withSpan("PostgresCommunityRepository.getElectionById", async () => {
      const query = "SELECT * FROM elections WHERE id = $1";
      return this.findOne<Election>(query, [id]);
    });
  }

  async updateElection(id: string, updates: Partial<Omit<Election, 'id' | 'createdAt' | 'updatedAt' | 'candidates'>>): Promise<Election> {
    return withSpan("PostgresCommunityRepository.updateElection", async () => {
      const updateFields: string[] = [];
      const params: any[] = [];
      let paramCount = 1;

      // Build dynamic update query
      Object.keys(updates).forEach((key) => {
        if (key !== 'id' && key !== 'createdAt' && key !== 'updatedAt' && key !== 'candidates') {
          updateFields.push(`${key} = $${paramCount}`);
          params.push((updates as any)[key]);
          paramCount++;
        }
      });

      // Always update the updated_at timestamp
      updateFields.push(`updated_at = $${paramCount}`);
      params.push(new Date());
      params.push(id); // for WHERE clause

      const query = `
        UPDATE elections
        SET ${updateFields.join(', ')}
        WHERE id = $${paramCount + 1}
        RETURNING *
      `;

      const result = await this.query(query, params);
      if (result.rows.length === 0) {
        throw new Error(`Election with id ${id} not found`);
      }
      return result.rows[0];
    });
  }

  async deleteElection(id: string): Promise<boolean> {
    return withSpan("PostgresCommunityRepository.deleteElection", async () => {
      const query = "DELETE FROM elections WHERE id = $1";
      const result = await this.query(query, [id]);
      return (result.rowCount || 0) > 0;
    });
  }

  async addElectionCandidate(candidate: Omit<ElectionCandidate, 'id' | 'voteCount' | 'createdAt'>): Promise<ElectionCandidate> {
    return withSpan("PostgresCommunityRepository.addElectionCandidate", async () => {
      const id = uuidv4();
      const now = new Date();

      const query = `
        INSERT INTO election_candidates (id, election_id, user_id, name, description, vote_count, created_at)
        VALUES ($1, $2, $3, $4, $5, $6, $7)
        RETURNING *
      `;

      const params = [
        id,
        candidate.electionId,
        candidate.userId,
        candidate.name,
        candidate.description,
        0, // initial vote count
        now,
      ];

      const result = await this.query(query, params);
      return result.rows[0];
    });
  }

  async removeElectionCandidate(id: string): Promise<boolean> {
    return withSpan("PostgresCommunityRepository.removeElectionCandidate", async () => {
      const query = "DELETE FROM election_candidates WHERE id = $1";
      const result = await this.query(query, [id]);
      return (result.rowCount || 0) > 0;
    });
  }

  async voteInElection(vote: Omit<ElectionVote, 'id' | 'createdAt'>): Promise<ElectionVote> {
    return withSpan("PostgresCommunityRepository.voteInElection", async () => {
      const id = uuidv4();
      const now = new Date();

      // First, check if user has already voted in this election
      const existingVoteQuery = "SELECT id FROM election_votes WHERE election_id = $1 AND user_id = $2";
      const existingVoteResult = await this.query(existingVoteQuery, [vote.electionId, vote.userId]);
      if (existingVoteResult.rows.length > 0) {
        throw new Error(`User ${vote.userId} has already voted in election ${vote.electionId}`);
      }

      const query = `
        INSERT INTO election_votes (id, election_id, user_id, candidate_id, created_at)
        VALUES ($1, $2, $3, $4, $5)
        RETURNING *
      `;

      const params = [
        id,
        vote.electionId,
        vote.userId,
        vote.candidateId,
        now,
      ];

      // Increment the vote count for the candidate
      await this.query(
        "UPDATE election_candidates SET vote_count = vote_count + 1 WHERE id = $1",
        [vote.candidateId]
      );

      const result = await this.query(query, params);
      return result.rows[0];
    });
  }

  async getElectionResults(electionId: string): Promise<ElectionCandidate[]> {
    return withSpan("PostgresCommunityRepository.getElectionResults", async () => {
      const query = "SELECT * FROM election_candidates WHERE election_id = $1 ORDER BY vote_count DESC";
      return this.findMany<ElectionCandidate>(query, [electionId]);
    });
  }

  async getElectionsByCommunity(communityId: string, limit: number, offset: number): Promise<Election[]> {
    return withSpan("PostgresCommunityRepository.getElectionsByCommunity", async () => {
      const query = `
        SELECT * FROM elections
        WHERE community_id = $1
        ORDER BY created_at DESC
        LIMIT $2 OFFSET $3
      `;
      return this.findMany<Election>(query, [communityId, limit, offset]);
    });
  }

  // Help Circle methods
  async createHelpCircle(helpCircle: Omit<HelpCircle, 'id' | 'createdAt' | 'updatedAt'>): Promise<HelpCircle> {
    return withSpan("PostgresCommunityRepository.createHelpCircle", async () => {
      const id = uuidv4();
      const now = new Date();

      const query = `
        INSERT INTO help_circles (id, community_id, title, description, location_lat, location_lon, location_address, radius_meters, status, owner_id, created_at, updated_at)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
        RETURNING *
      `;

      const params = [
        id,
        helpCircle.communityId,
        helpCircle.title,
        helpCircle.description,
        helpCircle.location.lat,
        helpCircle.location.lon,
        helpCircle.location.address,
        helpCircle.radiusMeters,
        helpCircle.status,
        helpCircle.ownerId,
        now,
        now,
      ];

      const result = await this.query(query, params);
      return result.rows[0];
    });
  }

  async getHelpCircleById(id: string): Promise<HelpCircle | null> {
    return withSpan("PostgresCommunityRepository.getHelpCircleById", async () => {
      const query = "SELECT * FROM help_circles WHERE id = $1";
      return this.findOne<HelpCircle>(query, [id]);
    });
  }

  async updateHelpCircle(id: string, updates: Partial<Omit<HelpCircle, 'id' | 'createdAt' | 'updatedAt'>>): Promise<HelpCircle> {
    return withSpan("PostgresCommunityRepository.updateHelpCircle", async () => {
      const updateFields: string[] = [];
      const params: any[] = [];
      let paramCount = 1;

      // Build dynamic update query
      Object.keys(updates).forEach((key) => {
        if (key !== 'id' && key !== 'createdAt' && key !== 'updatedAt') {
          updateFields.push(`${key} = $${paramCount}`);
          params.push((updates as any)[key]);
          paramCount++;
        }
      });

      // Always update the updated_at timestamp
      updateFields.push(`updated_at = $${paramCount}`);
      params.push(new Date());
      params.push(id); // for WHERE clause

      const query = `
        UPDATE help_circles
        SET ${updateFields.join(', ')}
        WHERE id = $${paramCount + 1}
        RETURNING *
      `;

      const result = await this.query(query, params);
      if (result.rows.length === 0) {
        throw new Error(`Help circle with id ${id} not found`);
      }
      return result.rows[0];
    });
  }

  async deleteHelpCircle(id: string): Promise<boolean> {
    return withSpan("PostgresCommunityRepository.deleteHelpCircle", async () => {
      const query = "DELETE FROM help_circles WHERE id = $1";
      const result = await this.query(query, [id]);
      return (result.rowCount || 0) > 0;
    });
  }

  async getHelpCirclesByCommunity(communityId: string, limit: number, offset: number): Promise<HelpCircle[]> {
    return withSpan("PostgresCommunityRepository.getHelpCirclesByCommunity", async () => {
      const query = `
        SELECT * FROM help_circles
        WHERE community_id = $1
        ORDER BY created_at DESC
        LIMIT $2 OFFSET $3
      `;
      return this.findMany<HelpCircle>(query, [communityId, limit, offset]);
    });
  }

  async createHelpCircleRequest(request: Omit<HelpCircleRequest, 'id' | 'createdAt' | 'updatedAt'>): Promise<HelpCircleRequest> {
    return withSpan("PostgresCommunityRepository.createHelpCircleRequest", async () => {
      const id = uuidv4();
      const now = new Date();

      const query = `
        INSERT INTO help_circle_requests (id, help_circle_id, requester_id, message, status, created_at, updated_at)
        VALUES ($1, $2, $3, $4, $5, $6, $7)
        RETURNING *
      `;

      const params = [
        id,
        request.helpCircleId,
        request.requesterId,
        request.message,
        request.status,
        now,
        now,
      ];

      const result = await this.query(query, params);
      return result.rows[0];
    });
  }

  async updateHelpCircleRequest(id: string, updates: Partial<Omit<HelpCircleRequest, 'id' | 'createdAt' | 'helpCircleId' | 'requesterId'>>): Promise<HelpCircleRequest> {
    return withSpan("PostgresCommunityRepository.updateHelpCircleRequest", async () => {
      const updateFields: string[] = [];
      const params: any[] = [];
      let paramCount = 1;

      // Build dynamic update query
      Object.keys(updates).forEach((key) => {
        if (key !== 'id' && key !== 'createdAt' && key !== 'helpCircleId' && key !== 'requesterId') {
          updateFields.push(`${key} = $${paramCount}`);
          params.push((updates as any)[key]);
          paramCount++;
        }
      });

      // Always update the updated_at timestamp
      updateFields.push(`updated_at = $${paramCount}`);
      params.push(new Date());
      params.push(id); // for WHERE clause

      const query = `
        UPDATE help_circle_requests
        SET ${updateFields.join(', ')}
        WHERE id = $${paramCount + 1}
        RETURNING *
      `;
      const result = await this.query(query, params);
      if (result.rows.length === 0) {
        throw new Error(`Help circle request with id ${id} not found`);
      }
      return result.rows[0];
    });
  }

  async getHelpCircleRequests(helpCircleId: string, limit: number, offset: number): Promise<HelpCircleRequest[]> {
    return withSpan("PostgresCommunityRepository.getHelpCircleRequests", async () => {
      const query = `
        SELECT * FROM help_circle_requests
        WHERE help_circle_id = $1
        ORDER BY created_at DESC
        LIMIT $2 OFFSET $3
      `;
      return this.findMany<HelpCircleRequest>(query, [helpCircleId, limit, offset]);
    });
  }

  // Rotating Interaction Mode methods
  async createRotatingInteractionMode(mode: Omit<RotatingInteractionMode, 'id' | 'createdAt' | 'updatedAt' | 'isActive'>): Promise<RotatingInteractionMode> {
    return withSpan("PostgresCommunityRepository.createRotatingInteractionMode", async () => {
      const id = uuidv4();
      const now = new Date();

      // Determine if the mode is currently active based on the time range
      const isActive = now >= mode.startTime && now <= mode.endTime;

      const query = `
        INSERT INTO rotating_interaction_modes (id, community_id, mode, start_time, end_time, is_active, created_at, updated_at)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
        RETURNING *
      `;

      const params = [
        id,
        mode.communityId,
        mode.mode,
        mode.startTime,
        mode.endTime,
        isActive,
        now,
        now,
      ];

      const result = await this.query(query, params);
      return result.rows[0];
    });
  }

  async getActiveInteractionMode(communityId: string): Promise<RotatingInteractionMode | null> {
    return withSpan("PostgresCommunityRepository.getActiveInteractionMode", async () => {
      const now = new Date();
      const query = `SELECT * FROM rotating_interaction_modes 
                   WHERE community_id = $1 
                   AND start_time <= $2 
                   AND end_time >= $2 
                   AND is_active = true 
                   ORDER BY created_at DESC LIMIT 1`;
      return this.findOne<RotatingInteractionMode>(query, [communityId, now]);
    });
  }

  async getRotatingInteractionModes(communityId: string, limit: number, offset: number): Promise<RotatingInteractionMode[]> {
    return withSpan("PostgresCommunityRepository.getRotatingInteractionModes", async () => {
      const query = `
        SELECT * FROM rotating_interaction_modes
        WHERE community_id = $1
        ORDER BY created_at DESC
        LIMIT $2 OFFSET $3
      `;
      return this.findMany<RotatingInteractionMode>(query, [communityId, limit, offset]);
    });
  }

  async updateRotatingInteractionMode(id: string, updates: Partial<RotatingInteractionMode>): Promise<RotatingInteractionMode> {
    return withSpan("PostgresCommunityRepository.updateRotatingInteractionMode", async () => {
      const updateFields: string[] = [];
      const params: any[] = [];
      let paramCount = 1;

      // Build dynamic update query
      Object.keys(updates).forEach((key) => {
        if (key !== 'id' && key !== 'createdAt' && key !== 'updatedAt') {
          updateFields.push(`${key} = $${paramCount}`);
          params.push((updates as any)[key]);
          paramCount++;
        }
      });

      // Always update the updated_at timestamp
      updateFields.push(`updated_at = $${paramCount}`);
      params.push(new Date());
      params.push(id); // for WHERE clause

      const query = `
        UPDATE rotating_interaction_modes
        SET ${updateFields.join(', ')}
        WHERE id = $${paramCount + 1}
        RETURNING *
      `;
      const result = await this.query(query, params);
      if (result.rows.length === 0) {
        throw new Error(`Rotating interaction mode with id ${id} not found`);
      }
      return result.rows[0];
    });
  }

  // Seasonal Theme methods
  async createSeasonalTheme(theme: Omit<SeasonalTheme, 'id' | 'createdAt' | 'updatedAt' | 'isActive'>): Promise<SeasonalTheme> {
    return withSpan("PostgresCommunityRepository.createSeasonalTheme", async () => {
      const id = uuidv4();
      const now = new Date();

      // Determine if the theme is currently active based on the date range
      const isActive = now >= theme.startDate && now <= theme.endDate;

      const query = `
        INSERT INTO seasonal_themes (id, community_id, name, description, theme_config, start_date, end_date, is_active, created_at, updated_at)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
        RETURNING *
      `;

      const params = [
        id,
        theme.communityId,
        theme.name,
        theme.description,
        JSON.stringify(theme.themeConfig),
        theme.startDate,
        theme.endDate,
        isActive,
        now,
        now,
      ];

      const result = await this.query(query, params);
      return result.rows[0];
    });
  }

  async getActiveSeasonalTheme(communityId: string): Promise<SeasonalTheme | null> {
    return withSpan("PostgresCommunityRepository.getActiveSeasonalTheme", async () => {
      const now = new Date();
      const query = `SELECT * FROM seasonal_themes 
                   WHERE community_id = $1 
                   AND start_date <= $2 
                   AND end_date >= $2 
                   AND is_active = true 
                   ORDER BY created_at DESC LIMIT 1`;
      return this.findOne<SeasonalTheme>(query, [communityId, now]);
    });
  }

  async getSeasonalThemes(communityId: string, limit: number, offset: number): Promise<SeasonalTheme[]> {
    return withSpan("PostgresCommunityRepository.getSeasonalThemes", async () => {
      const query = `
        SELECT * FROM seasonal_themes
        WHERE community_id = $1
        ORDER BY created_at DESC
        LIMIT $2 OFFSET $3
      `;
      return this.findMany<SeasonalTheme>(query, [communityId, limit, offset]);
    });
  }

  async updateSeasonalTheme(id: string, updates: Partial<SeasonalTheme>): Promise<SeasonalTheme> {
    return withSpan("PostgresCommunityRepository.updateSeasonalTheme", async () => {
      const updateFields: string[] = [];
      const params: any[] = [];
      let paramCount = 1;

      // Build dynamic update query
      Object.keys(updates).forEach((key) => {
        if (key !== 'id' && key !== 'createdAt' && key !== 'updatedAt') {
          updateFields.push(`${key} = $${paramCount}`);
          params.push((updates as any)[key]);
          paramCount++;
        }
      });

      // Always update the updated_at timestamp
      updateFields.push(`updated_at = $${paramCount}`);
      params.push(new Date());
      params.push(id); // for WHERE clause

      const query = `
        UPDATE seasonal_themes
        SET ${updateFields.join(', ')}
        WHERE id = $${paramCount + 1}
        RETURNING *
      `;
      const result = await this.query(query, params);
      if (result.rows.length === 0) {
        throw new Error(`Seasonal theme with id ${id} not found`);
      }
      return result.rows[0];
    });
  }

  // Surprise Event methods
  async createSurpriseEvent(event: Omit<SurpriseEvent, 'id' | 'createdAt' | 'updatedAt'>): Promise<SurpriseEvent> {
    return withSpan("PostgresCommunityRepository.createSurpriseEvent", async () => {
      const id = uuidv4();
      const now = new Date();

      const query = `
        INSERT INTO surprise_events (id, community_id, title, description, event_type, location_lat, location_lon, location_address, radius_meters, scheduled_time, duration_minutes, status, created_at, updated_at)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
        RETURNING *
      `;

      const params = [
        id,
        event.communityId,
        event.title,
        event.description,
        event.eventType,
        event.location?.lat,
        event.location?.lon,
        event.location?.address,
        event.radiusMeters,
        event.scheduledTime,
        event.durationMinutes,
        event.status,
        now,
        now,
      ];

      const result = await this.query(query, params);
      return result.rows[0];
    });
  }

  async getSurpriseEventById(id: string): Promise<SurpriseEvent | null> {
    return withSpan("PostgresCommunityRepository.getSurpriseEventById", async () => {
      const query = "SELECT * FROM surprise_events WHERE id = $1";
      return this.findOne<SurpriseEvent>(query, [id]);
    });
  }

  async getActiveSurpriseEvents(communityId: string, limit: number, offset: number): Promise<SurpriseEvent[]> {
    return withSpan("PostgresCommunityRepository.getActiveSurpriseEvents", async () => {
      const now = new Date();
      const query = `
        SELECT * FROM surprise_events
        WHERE community_id = $1
        AND status IN ('scheduled', 'active')
        AND scheduled_time >= $2
        ORDER BY scheduled_time ASC
        LIMIT $3 OFFSET $4
      `;
      return this.findMany<SurpriseEvent>(query, [communityId, now, limit, offset]);
    });
  }

  async updateSurpriseEvent(id: string, updates: Partial<Omit<SurpriseEvent, 'id' | 'createdAt' | 'updatedAt' | 'communityId'>>): Promise<SurpriseEvent> {
    return withSpan("PostgresCommunityRepository.updateSurpriseEvent", async () => {
      const updateFields: string[] = [];
      const params: any[] = [];
      let paramCount = 1;

      // Build dynamic update query
      Object.keys(updates).forEach((key) => {
        if (key !== 'id' && key !== 'createdAt' && key !== 'updatedAt' && key !== 'communityId') {
          updateFields.push(`${key} = $${paramCount}`);
          params.push((updates as any)[key]);
          paramCount++;
        }
      });

      // Always update the updated_at timestamp
      updateFields.push(`updated_at = $${paramCount}`);
      params.push(new Date());
      params.push(id); // for WHERE clause

      const query = `
        UPDATE surprise_events
        SET ${updateFields.join(', ')}
        WHERE id = $${paramCount + 1}
        RETURNING *
      `;
      const result = await this.query(query, params);
      if (result.rows.length === 0) {
        throw new Error(`Surprise event with id ${id} not found`);
      }
      return result.rows[0];
    });
  }

  // Community Feature Drop methods
  async createCommunityFeatureDrop(drop: Omit<CommunityFeatureDrop, 'id' | 'createdAt' | 'updatedAt'>): Promise<CommunityFeatureDrop> {
    return withSpan("PostgresCommunityRepository.createCommunityFeatureDrop", async () => {
      const id = uuidv4();
      const now = new Date();

      const query = `
        INSERT INTO community_feature_drops (id, community_id, title, description, feature_id, feature_config, status, test_group_size, test_duration_days, created_at, updated_at)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
        RETURNING *
      `;

      const params = [
        id,
        drop.communityId,
        drop.title,
        drop.description,
        drop.featureId,
        JSON.stringify(drop.featureConfig),
        drop.status,
        drop.testGroupSize,
        drop.testDurationDays,
        now,
        now,
      ];

      const result = await this.query(query, params);
      return result.rows[0];
    });
  }

  async getCommunityFeatureDropById(id: string): Promise<CommunityFeatureDrop | null> {
    return withSpan("PostgresCommunityRepository.getCommunityFeatureDropById", async () => {
      const query = "SELECT * FROM community_feature_drops WHERE id = $1";
      return this.findOne<CommunityFeatureDrop>(query, [id]);
    });
  }

  async getCommunityFeatureDrops(communityId: string, limit: number, offset: number): Promise<CommunityFeatureDrop[]> {
    return withSpan("PostgresCommunityRepository.getCommunityFeatureDrops", async () => {
      const query = `
        SELECT * FROM community_feature_drops
        WHERE community_id = $1
        ORDER BY created_at DESC
        LIMIT $2 OFFSET $3
      `;
      return this.findMany<CommunityFeatureDrop>(query, [communityId, limit, offset]);
    });
  }

  async joinFeatureDropTest(participant: Omit<CommunityFeatureDropParticipant, 'id' | 'joinedAt' | 'isActive'>): Promise<CommunityFeatureDropParticipant> {
    return withSpan("PostgresCommunityRepository.joinFeatureDropTest", async () => {
      const id = uuidv4();
      const now = new Date();

      const query = `
        INSERT INTO community_feature_drop_participants (id, feature_drop_id, user_id, joined_at, feedback, rating, is_active)
        VALUES ($1, $2, $3, $4, $5, $6, $7)
        RETURNING *
      `;

      const params = [
        id,
        participant.featureDropId,
        participant.userId,
        now,
        participant.feedback,
        participant.rating,
        true, // isActive
      ];

      const result = await this.query(query, params);
      return result.rows[0];
    });
  }

  async leaveFeatureDropTest(featureDropId: string, userId: string): Promise<boolean> {
    return withSpan("PostgresCommunityRepository.leaveFeatureDropTest", async () => {
      const query = `UPDATE community_feature_drop_participants SET is_active = false WHERE feature_drop_id = $1 AND user_id = $2`;
      const result = await this.query(query, [featureDropId, userId]);
      return (result.rowCount || 0) > 0;
    });
  }

  async updateFeatureDropParticipant(featureDropId: string, userId: string, updates: Partial<Omit<CommunityFeatureDropParticipant, 'id' | 'joinedAt' | 'featureDropId' | 'userId'>>): Promise<CommunityFeatureDropParticipant> {
    return withSpan("PostgresCommunityRepository.updateFeatureDropParticipant", async () => {
      const updateFields: string[] = [];
      const params: any[] = [];
      let paramCount = 1;

      // Build dynamic update query
      Object.keys(updates).forEach((key) => {
        if (key !== 'id' && key !== 'joinedAt' && key !== 'featureDropId' && key !== 'userId') {
          updateFields.push(`${key} = $${paramCount}`);
          params.push((updates as any)[key]);
          paramCount++;
        }
      });

      params.push(featureDropId, userId); // for WHERE clause

      const query = `
        UPDATE community_feature_drop_participants
        SET ${updateFields.join(', ')}
        WHERE feature_drop_id = $${paramCount + 1} AND user_id = $${paramCount + 2}
        RETURNING *
      `;
      const result = await this.query(query, params);
      if (result.rows.length === 0) {
        throw new Error(`Feature drop participant with featureDropId ${featureDropId} and userId ${userId} not found`);
      }
      return result.rows[0];
    });
  }

  async getUserDiscoveryRadius(userId: string): Promise<number | null> {
    return withSpan("PostgresCommunityRepository.getUserDiscoveryRadius", async () => {
      // For now, return null to indicate no radius is set in this repository
      // The actual radius would come from user settings service
      return null;
    });
  }

  async setUserDiscoveryRadius(userId: string, radiusMeters: number): Promise<number> {
    return withSpan("PostgresCommunityRepository.setUserDiscoveryRadius", async () => {
      // For now, just return the radius as we're not persisting it in this repository
      // Actual persistence would be handled by user settings service
      return radiusMeters;
    });
  }
}
