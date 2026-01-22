import { Pool, QueryResult } from 'pg';
import { Profile, ProfileVersion, KYCRequest, PayoutAccount, ReservedHandle, Following, Blocking, ProfileCompleteness } from '../../domain/models/Profile';
import { ProfileRepository } from '../../domain/repositories/ProfileRepository';
import { CryptoService } from '../../application/services/CryptoService';

export class PostgreSQLProfileRepository implements ProfileRepository {
  private pool: Pool;
  private cryptoService: CryptoService | null = null;

  constructor(pool: Pool) {
    this.pool = pool;
  }
  
  setCryptoService(cryptoService: CryptoService): void {
    this.cryptoService = cryptoService;
  }

  async create(profile: Omit<Profile, 'id' | 'createdAt' | 'updatedAt' | 'deletedAt'>): Promise<Profile> {
    const query = `
      INSERT INTO profiles (user_id, display_name, handle, bio, avatar_ref, privacy_flags, metrics_snapshot, preferences)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING *;
    `;
    
    const values = [
      profile.userId,
      profile.displayName,
      profile.handle,
      profile.bio,
      profile.avatarRef,
      JSON.stringify(profile.privacyFlags),
      JSON.stringify(profile.metricsSnapshot),
      JSON.stringify(profile.preferences || {})
    ];
    
    const result: QueryResult = await this.pool.query(query, values);
    return this.mapProfileRowToProfile(result.rows[0]);
  }

  async findById(id: string): Promise<Profile | null> {
    const query = 'SELECT * FROM profiles WHERE id = $1 AND deleted_at IS NULL;';
    const result: QueryResult = await this.pool.query(query, [id]);
    
    if (result.rows.length === 0) {
      return null;
    }
    
    return this.mapProfileRowToProfile(result.rows[0]);
  }

  async findByUserId(userId: string): Promise<Profile | null> {
    const query = 'SELECT * FROM profiles WHERE user_id = $1 AND deleted_at IS NULL;';
    const result: QueryResult = await this.pool.query(query, [userId]);
    
    if (result.rows.length === 0) {
      return null;
    }
    
    return this.mapProfileRowToProfile(result.rows[0]);
  }

  async findByHandle(handle: string): Promise<Profile | null> {
    const query = 'SELECT * FROM profiles WHERE handle = $1 AND deleted_at IS NULL;';
    const result: QueryResult = await this.pool.query(query, [handle]);
    
    if (result.rows.length === 0) {
      return null;
    }
    
    return this.mapProfileRowToProfile(result.rows[0]);
  }

  async searchProfiles(query: string, limit: number = 50): Promise<Profile[]> {
    const sql = `
      SELECT * FROM profiles 
      WHERE deleted_at IS NULL 
      AND (display_name ILIKE $1 OR handle ILIKE $1)
      AND privacy_flags->>'searchVisibility' = 'true'
      ORDER BY created_at DESC
      LIMIT $2;
    `;
    
    const searchQuery = `%${query}%`;
    const result: QueryResult = await this.pool.query(sql, [searchQuery, limit]);
    return result.rows.map(row => this.mapProfileRowToProfile(row));
  }

  async update(id: string, updates: Partial<Profile>): Promise<Profile> {
    const fields: string[] = [];
    const values: any[] = [];
    let index = 1;

    // Build dynamic update query
    Object.keys(updates).forEach(key => {
      if (key !== 'id' && key !== 'createdAt' && key !== 'updatedAt' && key !== 'deletedAt') {
        fields.push(`${key} = $${index}`);
        values.push(
          key === 'privacyFlags' || key === 'metricsSnapshot' || key === 'preferences'
            ? JSON.stringify((updates as any)[key]) 
            : (updates as any)[key]
        );
        index++;
      }
    });

    if (fields.length === 0) {
      throw new Error('No valid fields to update');
    }

    values.push(id); // Add ID for WHERE clause
    const sql = `
      UPDATE profiles 
      SET ${fields.join(', ')}, updated_at = CURRENT_TIMESTAMP
      WHERE id = $${index}
      RETURNING *;
    `;

    const result: QueryResult = await this.pool.query(sql, values);
    
    if (result.rows.length === 0) {
      throw new Error('Profile not found');
    }
    
    return this.mapProfileRowToProfile(result.rows[0]);
  }

  async delete(id: string): Promise<void> {
    const query = 'UPDATE profiles SET deleted_at = CURRENT_TIMESTAMP WHERE id = $1;';
    await this.pool.query(query, [id]);
  }

  async findAll(): Promise<Profile[]> {
    const query = 'SELECT * FROM profiles WHERE deleted_at IS NULL ORDER BY created_at DESC;';
    const result: QueryResult = await this.pool.query(query);
    return result.rows.map(row => this.mapProfileRowToProfile(row));
  }

  // Profile version operations
  async createVersion(version: Omit<ProfileVersion, 'id' | 'createdAt'>): Promise<ProfileVersion> {
    const query = `
      INSERT INTO profile_versions (profile_id, delta_json, version)
      VALUES ($1, $2, $3)
      RETURNING *;
    `;
    
    const values = [
      version.profileId,
      JSON.stringify(version.deltaJson),
      version.version
    ];
    
    const result: QueryResult = await this.pool.query(query, values);
    return this.mapProfileVersionRowToProfileVersion(result.rows[0]);
  }

  async getVersions(profileId: string): Promise<ProfileVersion[]> {
    const query = 'SELECT * FROM profile_versions WHERE profile_id = $1 ORDER BY version ASC;';
    const result: QueryResult = await this.pool.query(query, [profileId]);
    return result.rows.map(row => this.mapProfileVersionRowToProfileVersion(row));
  }

  // KYC operations
  async createKYCRequest(request: Omit<KYCRequest, 'id' | 'createdAt' | 'updatedAt'>): Promise<KYCRequest> {
    const query = `
      INSERT INTO kyc_requests (user_id, provider_id, kyc_level, status, result_meta)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *;
    `;
    
    const values = [
      request.userId,
      request.providerId,
      request.kycLevel,
      request.status,
      JSON.stringify(request.resultMeta)
    ];
    
    const result: QueryResult = await this.pool.query(query, values);
    return this.mapKYCRequestRowToKYCRequest(result.rows[0]);
  }

  async findKYCRequestById(id: string): Promise<KYCRequest | null> {
    const query = 'SELECT * FROM kyc_requests WHERE id = $1;';
    const result: QueryResult = await this.pool.query(query, [id]);
    
    if (result.rows.length === 0) {
      return null;
    }
    
    return this.mapKYCRequestRowToKYCRequest(result.rows[0]);
  }

  async findKYCRequestsByUserId(userId: string): Promise<KYCRequest[]> {
    const query = 'SELECT * FROM kyc_requests WHERE user_id = $1 ORDER BY created_at DESC;';
    const result: QueryResult = await this.pool.query(query, [userId]);
    return result.rows.map(row => this.mapKYCRequestRowToKYCRequest(row));
  }

  async updateKYCRequest(id: string, updates: Partial<KYCRequest>): Promise<KYCRequest> {
    const fields: string[] = [];
    const values: any[] = [];
    let index = 1;

    // Build dynamic update query
    Object.keys(updates).forEach(key => {
      if (key !== 'id' && key !== 'createdAt' && key !== 'updatedAt') {
        fields.push(`${key} = $${index}`);
        values.push(
          key === 'resultMeta' 
            ? JSON.stringify((updates as any)[key]) 
            : (updates as any)[key]
        );
        index++;
      }
    });

    if (fields.length === 0) {
      throw new Error('No valid fields to update');
    }

    values.push(id); // Add ID for WHERE clause
    const query = `
      UPDATE kyc_requests 
      SET ${fields.join(', ')}, updated_at = CURRENT_TIMESTAMP
      WHERE id = $${index}
      RETURNING *;
    `;

    const result: QueryResult = await this.pool.query(query, values);
    
    if (result.rows.length === 0) {
      throw new Error('KYC request not found');
    }
    
    return this.mapKYCRequestRowToKYCRequest(result.rows[0]);
  }

  // Payout account operations
  async createPayoutAccount(account: Omit<PayoutAccount, 'id' | 'createdAt' | 'updatedAt'>): Promise<PayoutAccount> {
    const query = `
      INSERT INTO payout_accounts (user_id, encrypted_account_data_ref, account_type, status)
      VALUES ($1, $2, $3, $4)
      RETURNING *;
    `;
    
    const values = [
      account.userId,
      account.encryptedAccountDataRef,
      account.accountType,
      account.status
    ];
    
    const result: QueryResult = await this.pool.query(query, values);
    return this.mapPayoutAccountRowToPayoutAccount(result.rows[0]);
  }

  async findPayoutAccountById(id: string): Promise<PayoutAccount | null> {
    const query = 'SELECT * FROM payout_accounts WHERE id = $1;';
    const result: QueryResult = await this.pool.query(query, [id]);
    
    if (result.rows.length === 0) {
      return null;
    }
    
    return this.mapPayoutAccountRowToPayoutAccount(result.rows[0]);
  }

  async findPayoutAccountsByUserId(userId: string): Promise<PayoutAccount[]> {
    const query = 'SELECT * FROM payout_accounts WHERE user_id = $1 ORDER BY created_at DESC;';
    const result: QueryResult = await this.pool.query(query, [userId]);
    return result.rows.map(row => this.mapPayoutAccountRowToPayoutAccount(row));
  }

  async updatePayoutAccount(id: string, updates: Partial<PayoutAccount>): Promise<PayoutAccount> {
    const fields: string[] = [];
    const values: any[] = [];
    let index = 1;

    // Build dynamic update query
    Object.keys(updates).forEach(key => {
      if (key !== 'id' && key !== 'createdAt' && key !== 'updatedAt') {
        fields.push(`${key} = $${index}`);
        values.push((updates as any)[key]);
        index++;
      }
    });

    if (fields.length === 0) {
      throw new Error('No valid fields to update');
    }

    values.push(id); // Add ID for WHERE clause
    const query = `
      UPDATE payout_accounts 
      SET ${fields.join(', ')}, updated_at = CURRENT_TIMESTAMP
      WHERE id = $${index}
      RETURNING *;
    `;

    const result: QueryResult = await this.pool.query(query, values);
    
    if (result.rows.length === 0) {
      throw new Error('Payout account not found');
    }
    
    return this.mapPayoutAccountRowToPayoutAccount(result.rows[0]);
  }

  async deletePayoutAccount(id: string): Promise<void> {
    const query = 'DELETE FROM payout_accounts WHERE id = $1;';
    await this.pool.query(query, [id]);
  }

  // Reserved handle operations
  async createReservedHandle(handle: Omit<ReservedHandle, 'id' | 'createdAt'>): Promise<ReservedHandle> {
    const query = `
      INSERT INTO reserved_handles (handle, reserved_by_admin, reserved_until)
      VALUES ($1, $2, $3)
      RETURNING *;
    `;
    
    const values = [
      handle.handle,
      handle.reservedByAdmin,
      handle.reservedUntil
    ];
    
    const result: QueryResult = await this.pool.query(query, values);
    return this.mapReservedHandleRowToReservedHandle(result.rows[0]);
  }

  async findReservedHandle(handle: string): Promise<ReservedHandle | null> {
    const query = 'SELECT * FROM reserved_handles WHERE handle = $1;';
    const result: QueryResult = await this.pool.query(query, [handle]);
    
    if (result.rows.length === 0) {
      return null;
    }
    
    return this.mapReservedHandleRowToReservedHandle(result.rows[0]);
  }

  async isHandleReserved(handle: string): Promise<boolean> {
    const query = `
      SELECT 1 FROM reserved_handles 
      WHERE handle = $1 
      AND (reserved_until IS NULL OR reserved_until > CURRENT_TIMESTAMP);
    `;
    const result: QueryResult = await this.pool.query(query, [handle]);
    return result.rows.length > 0;
  }

  async releaseReservedHandle(handle: string): Promise<void> {
    const query = 'DELETE FROM reserved_handles WHERE handle = $1;';
    await this.pool.query(query, [handle]);
  }

  // Social operations
  async followUser(followerId: string, followingId: string): Promise<Following> {
    // Check if already following
    const existing = await this.isFollowing(followerId, followingId);
    if (existing) {
      throw new Error('Already following this user');
    }
    
    // Check if trying to follow self
    if (followerId === followingId) {
      throw new Error('Cannot follow yourself');
    }
    
    const query = `
      INSERT INTO followings (follower_id, following_id)
      VALUES ($1, $2)
      RETURNING *;
    `;
    
    const values = [followerId, followingId];
    const result: QueryResult = await this.pool.query(query, values);
    return this.mapFollowingRowToFollowing(result.rows[0]);
  }

  async unfollowUser(followerId: string, followingId: string): Promise<void> {
    const query = 'DELETE FROM followings WHERE follower_id = $1 AND following_id = $2;';
    await this.pool.query(query, [followerId, followingId]);
  }

  async getFollowers(userId: string, limit: number = 50): Promise<Following[]> {
    const query = `
      SELECT * FROM followings 
      WHERE following_id = $1 
      ORDER BY created_at DESC
      LIMIT $2;
    `;
    
    const result: QueryResult = await this.pool.query(query, [userId, limit]);
    return result.rows.map(row => this.mapFollowingRowToFollowing(row));
  }

  async getFollowing(userId: string, limit: number = 50): Promise<Following[]> {
    const query = `
      SELECT * FROM followings 
      WHERE follower_id = $1 
      ORDER BY created_at DESC
      LIMIT $2;
    `;
    
    const result: QueryResult = await this.pool.query(query, [userId, limit]);
    return result.rows.map(row => this.mapFollowingRowToFollowing(row));
  }

  async isFollowing(followerId: string, followingId: string): Promise<boolean> {
    const query = 'SELECT 1 FROM followings WHERE follower_id = $1 AND following_id = $2;';
    const result: QueryResult = await this.pool.query(query, [followerId, followingId]);
    return result.rows.length > 0;
  }

  // Blocking operations
  async blockUser(blockerId: string, blockedId: string): Promise<Blocking> {
    // Check if already blocking
    const existing = await this.isBlocked(blockerId, blockedId);
    if (existing) {
      throw new Error('Already blocking this user');
    }
    
    // Check if trying to block self
    if (blockerId === blockedId) {
      throw new Error('Cannot block yourself');
    }
    
    const query = `
      INSERT INTO blockings (blocker_id, blocked_id)
      VALUES ($1, $2)
      RETURNING *;
    `;
    
    const values = [blockerId, blockedId];
    const result: QueryResult = await this.pool.query(query, values);
    return this.mapBlockingRowToBlocking(result.rows[0]);
  }

  async unblockUser(blockerId: string, blockedId: string): Promise<void> {
    const query = 'DELETE FROM blockings WHERE blocker_id = $1 AND blocked_id = $2;';
    await this.pool.query(query, [blockerId, blockedId]);
  }

  async getBlockedUsers(blockerId: string): Promise<Blocking[]> {
    const query = 'SELECT * FROM blockings WHERE blocker_id = $1 ORDER BY created_at DESC;';
    const result: QueryResult = await this.pool.query(query, [blockerId]);
    return result.rows.map(row => this.mapBlockingRowToBlocking(row));
  }

  async isBlocked(blockerId: string, blockedId: string): Promise<boolean> {
    const query = 'SELECT 1 FROM blockings WHERE blocker_id = $1 AND blocked_id = $2;';
    const result: QueryResult = await this.pool.query(query, [blockerId, blockedId]);
    return result.rows.length > 0;
  }

  // Profile completeness operations
  async calculateProfileCompleteness(profileId: string): Promise<ProfileCompleteness> {
    const profile = await this.findById(profileId);
    if (!profile) {
      throw new Error('Profile not found');
    }

    const missingFields: string[] = [];
    let completenessScore = 100;

    // Check required fields
    if (!profile.displayName || profile.displayName.trim() === '') {
      missingFields.push('displayName');
      completenessScore -= 20;
    }

    if (!profile.handle || profile.handle.trim() === '') {
      missingFields.push('handle');
      completenessScore -= 20;
    }

    if (!profile.bio || profile.bio.trim() === '') {
      missingFields.push('bio');
      completenessScore -= 15;
    }

    if (!profile.avatarRef || profile.avatarRef.trim() === '') {
      missingFields.push('avatarRef');
      completenessScore -= 15;
    }

    // Check preferences
    if (!profile.preferences) {
      missingFields.push('preferences');
      completenessScore -= 10;
    }

    // Ensure score is between 0 and 100
    completenessScore = Math.max(0, Math.min(100, completenessScore));

    const profileCompleteness: ProfileCompleteness = {
      profileId,
      completenessScore,
      missingFields,
      lastCalculated: new Date()
    };

    // Save to database
    const query = `
      INSERT INTO profile_completeness (profile_id, completeness_score, missing_fields, last_calculated)
      VALUES ($1, $2, $3, $4)
      ON CONFLICT (profile_id) 
      DO UPDATE SET 
        completeness_score = $2, 
        missing_fields = $3, 
        last_calculated = $4
      RETURNING *;
    `;

    const values = [
      profileId,
      completenessScore,
      JSON.stringify(missingFields),
      profileCompleteness.lastCalculated
    ];

    const result: QueryResult = await this.pool.query(query, values);
    return this.mapProfileCompletenessRowToProfileCompleteness(result.rows[0]);
  }

  async getProfileCompleteness(profileId: string): Promise<ProfileCompleteness | null> {
    const query = 'SELECT * FROM profile_completeness WHERE profile_id = $1;';
    const result: QueryResult = await this.pool.query(query, [profileId]);
    
    if (result.rows.length === 0) {
      return null;
    }
    
    return this.mapProfileCompletenessRowToProfileCompleteness(result.rows[0]);
  }

  // Helper methods for mapping database rows to domain objects
  private mapProfileRowToProfile(row: any): Profile {
    return {
      id: row.id,
      userId: row.user_id,
      displayName: row.display_name,
      handle: row.handle,
      bio: row.bio,
      avatarRef: row.avatar_ref,
      privacyFlags: row.privacy_flags,
      metricsSnapshot: row.metrics_snapshot,
      preferences: row.preferences,
      version: row.version,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      deletedAt: row.deleted_at
    };
  }

  private mapProfileVersionRowToProfileVersion(row: any): ProfileVersion {
    return {
      id: row.id,
      profileId: row.profile_id,
      deltaJson: row.delta_json,
      version: row.version,
      createdAt: row.created_at
    };
  }

  private mapKYCRequestRowToKYCRequest(row: any): KYCRequest {
    return {
      id: row.id,
      userId: row.user_id,
      providerId: row.provider_id,
      kycLevel: row.kyc_level,
      status: row.status,
      resultMeta: row.result_meta,
      createdAt: row.created_at,
      updatedAt: row.updated_at
    };
  }

  private mapPayoutAccountRowToPayoutAccount(row: any): PayoutAccount {
    return {
      id: row.id,
      userId: row.user_id,
      encryptedAccountDataRef: row.encrypted_account_data_ref,
      accountType: row.account_type,
      status: row.status,
      createdAt: row.created_at,
      updatedAt: row.updated_at
    };
  }

  private mapReservedHandleRowToReservedHandle(row: any): ReservedHandle {
    return {
      id: row.id,
      handle: row.handle,
      reservedByAdmin: row.reserved_by_admin,
      reservedUntil: row.reserved_until,
      createdAt: row.created_at
    };
  }

  private mapFollowingRowToFollowing(row: any): Following {
    return {
      id: row.id,
      followerId: row.follower_id,
      followingId: row.following_id,
      createdAt: row.created_at
    };
  }

  private mapBlockingRowToBlocking(row: any): Blocking {
    return {
      id: row.id,
      blockerId: row.blocker_id,
      blockedId: row.blocked_id,
      createdAt: row.created_at
    };
  }

  private mapProfileCompletenessRowToProfileCompleteness(row: any): ProfileCompleteness {
    return {
      profileId: row.profile_id,
      completenessScore: row.completeness_score,
      missingFields: row.missing_fields,
      lastCalculated: row.last_calculated
    };
  }
}