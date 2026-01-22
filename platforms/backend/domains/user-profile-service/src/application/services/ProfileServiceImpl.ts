import { Profile, ProfileVersion, KYCRequest, PayoutAccount, Following, Blocking, ProfileCompleteness, PersonaType, ProfileVisibility } from '../../domain/models/Profile';
import { KYCLevel } from '../../domain/models/KYCRequest';
import { Persona } from '../../domain/models/Persona';
import { ProfileRepository } from '../../domain/repositories/ProfileRepository';
import { ProfileService } from './ProfileService';
import { RateLimitService } from './RateLimitService';
import { AuthService } from './AuthService';
import { CryptoService } from './CryptoService';
import { RBACService } from './RBACService';
import { MetricsService } from './MetricsService';
import { CacheService } from './CacheService';
import { ResilienceService } from '../../infrastructure/resilience/ResilienceService';
import { ZeroTrustSecurityService } from '../../infrastructure/security/ZeroTrustSecurityService';
import { ThreatDetectionService } from '../../infrastructure/security/ThreatDetectionService';
import { ChaosEngineeringService, BlueGreenDeploymentService, SLOMonitoringService } from '../../infrastructure/operations';

export class ProfileServiceImpl implements ProfileService {
  private profileRepository: ProfileRepository;
  private rateLimitService: RateLimitService | null = null;
  private authService: AuthService | null = null;
  private cryptoService: CryptoService | null = null;
  private rbacService: RBACService | null = null;
  private metricsService: MetricsService | null = null;
  private cacheService: CacheService | null = null;
  
  // Resilience service
  private resilienceService: ResilienceService;
  
  // Security services
  private zeroTrustSecurityService: ZeroTrustSecurityService | null = null;
  private threatDetectionService: ThreatDetectionService | null = null;
  
  // Operational excellence services
  private chaosEngineeringService: ChaosEngineeringService | null = null;
  private blueGreenDeploymentService: BlueGreenDeploymentService | null = null;
  private sloMonitoringService: SLOMonitoringService | null = null;

  constructor(profileRepository: ProfileRepository) {
    this.profileRepository = profileRepository;
    
    // Initialize resilience service
    this.resilienceService = new ResilienceService();
  }

  setRateLimitService(rateLimitService: RateLimitService): void {
    this.rateLimitService = rateLimitService;
  }
  
  setAuthService(authService: AuthService): void {
    this.authService = authService;
  }
  
  setCryptoService(cryptoService: CryptoService): void {
    this.cryptoService = cryptoService;
  }
  
  setRBACService(rbacService: RBACService): void {
    this.rbacService = rbacService;
  }
  
  setMetricsService(metricsService: MetricsService): void {
    this.metricsService = metricsService;
  }
  
  setCacheService(cacheService: CacheService): void {
    this.cacheService = cacheService;
  }
  
  setZeroTrustSecurityService(securityService: ZeroTrustSecurityService): void {
    this.zeroTrustSecurityService = securityService;
  }
  
  setThreatDetectionService(threatService: ThreatDetectionService): void {
    this.threatDetectionService = threatService;
  }
  
  setChaosEngineeringService(chaosService: ChaosEngineeringService): void {
    this.chaosEngineeringService = chaosService;
  }
  
  setBlueGreenDeploymentService(deploymentService: BlueGreenDeploymentService): void {
    this.blueGreenDeploymentService = deploymentService;
  }
  
  setSLOMonitoringService(sloService: SLOMonitoringService): void {
    this.sloMonitoringService = sloService;
  }

  async createProfile(userId: string, handle: string, displayName: string, bio: string): Promise<Profile> {
    // Validate inputs
    if (!userId || typeof userId !== 'string') {
      throw new Error('User ID is required and must be a string');
    }
    
    if (!handle || typeof handle !== 'string' || handle.trim().length === 0) {
      throw new Error('Handle is required and must be a non-empty string');
    }
    
    if (handle.length < 3 || handle.length > 30) {
      throw new Error('Handle must be between 3 and 30 characters');
    }
    
    if (!(await this.isHandleValid(handle))) {
      throw new Error('Invalid handle format');
    }

    if (!(await this.isHandleAvailable(handle))) {
      throw new Error('Handle is already taken');
    }
    
    if (!displayName || typeof displayName !== 'string' || displayName.trim().length === 0) {
      throw new Error('Display name is required and must be a non-empty string');
    }
    
    if (displayName.length > 50) {
      throw new Error('Display name must be less than 50 characters');
    }
    
    if (bio && typeof bio !== 'string') {
      throw new Error('Bio must be a string');
    }
    
    if (bio && bio.length > 200) {
      throw new Error('Bio must be less than 200 characters');
    }

    // Use resilience service for database operations
    return await this.resilienceService.executeWithDatabaseResilience(() => 
      this.profileRepository.create({
        userId,
        handle,
        displayName,
        bio,
        avatarRef: '',
        privacyFlags: {
          searchVisibility: true,
          profileVisibility: ProfileVisibility.PUBLIC,
          contactVisibility: ProfileVisibility.FOLLOWERS_ONLY
        },
        metricsSnapshot: {
          followersCount: 0,
          followingCount: 0,
          postsCount: 0,
          reputationScore: 0
        },
        version: 1
      })
    );
  }

  async getProfileById(id: string): Promise<Profile | null> {
    const startTime = Date.now();
    
    // Try to get from cache first
    if (this.cacheService) {
      const cachedProfile = await this.cacheService.get<Profile>(`profile:id:${id}`);
      if (cachedProfile) {
        // Record SLO metrics for cache hit
        if (this.sloMonitoringService) {
          await this.sloMonitoringService.recordLatency(Date.now() - startTime, 50); // Expect cache hits to be fast
          await this.sloMonitoringService.recordAvailability(true);
        }
        return cachedProfile;
      }
    }

    try {
      // Security check: Analyze security event
      if (this.threatDetectionService) {
        // In a real implementation, we would have access to request context
        // For now, we'll simulate a security event
        const securityEvent = {
          id: `event-${Date.now()}`,
          timestamp: Date.now(),
          eventType: 'profile_access',
          sourceIp: '0.0.0.0', // Would come from request context
          userAgent: 'unknown', // Would come from request context
          userId: id,
          severity: 'low' as const,
          details: { action: 'get_profile_by_id' }
        };
        
        const isThreat = await this.threatDetectionService.analyzeSecurityEvent(securityEvent);
        if (isThreat) {
          // Record SLO metrics for security threat
          if (this.sloMonitoringService) {
            await this.sloMonitoringService.recordAvailability(false);
          }
          throw new Error('Security threat detected');
        }
      }

      // Use resilience service for database operations
      const profile = await this.resilienceService.executeWithDatabaseResilience(() => 
        this.profileRepository.findById(id)
      );
      
      // Cache the profile for 5 minutes
      if (profile && this.cacheService) {
        await this.cacheService.set(`profile:id:${id}`, profile, 300);
      }
      
      // Record metrics
      if (this.metricsService) {
        const latency = (Date.now() - startTime) / 1000;
        this.metricsService.recordProfileReadLatency(latency);
      }
      
      // Record SLO metrics
      if (this.sloMonitoringService) {
        await this.sloMonitoringService.recordLatency(Date.now() - startTime, 200);
        await this.sloMonitoringService.recordAvailability(true);
      }
      
      return profile;
    } catch (error) {
      // Record SLO metrics for error
      if (this.sloMonitoringService) {
        await this.sloMonitoringService.recordAvailability(false);
        await this.sloMonitoringService.recordError(true);
      }
      
      // Record metrics
      if (this.metricsService) {
        const latency = (Date.now() - startTime) / 1000;
        this.metricsService.recordProfileReadLatency(latency);
      }
      
      throw error;
    }
  }

  async getProfileByUserId(userId: string): Promise<Profile | null> {
    // Try to get from cache first
    if (this.cacheService) {
      const cachedProfile = await this.cacheService.get<Profile>(`profile:userId:${userId}`);
      if (cachedProfile) {
        return cachedProfile;
      }
    }

    const startTime = Date.now();
    try {
      // Use resilience service for database operations
      const profile = await this.resilienceService.executeWithDatabaseResilience(() => 
        this.profileRepository.findByUserId(userId)
      );
      
      // Cache the profile for 5 minutes
      if (profile && this.cacheService) {
        await this.cacheService.set(`profile:userId:${userId}`, profile, 300);
      }
      
      // Record metrics
      if (this.metricsService) {
        const latency = (Date.now() - startTime) / 1000;
        this.metricsService.recordProfileReadLatency(latency);
      }
      
      return profile;
    } catch (error) {
      // Record metrics
      if (this.metricsService) {
        const latency = (Date.now() - startTime) / 1000;
        this.metricsService.recordProfileReadLatency(latency);
      }
      
      throw error;
    }
  }

  async getProfileByHandle(handle: string): Promise<Profile | null> {
    // Try to get from cache first
    if (this.cacheService) {
      const cachedProfile = await this.cacheService.get<Profile>(`profile:handle:${handle}`);
      if (cachedProfile) {
        // If profile exists but search visibility is disabled, return null (as if not found)
        if (cachedProfile && !cachedProfile.privacyFlags.searchVisibility) {
          return null;
        }
        return cachedProfile;
      }
    }

    const startTime = Date.now();
    try {
      const profile = await this.profileRepository.findByHandle(handle);
      
      // Cache the profile for 5 minutes
      if (profile && this.cacheService) {
        await this.cacheService.set(`profile:handle:${handle}`, profile, 300);
      }
      
      // Record metrics
      if (this.metricsService) {
        const latency = (Date.now() - startTime) / 1000;
        this.metricsService.recordProfileReadLatency(latency);
      }
      
      // If profile exists but search visibility is disabled, return null (as if not found)
      if (profile && !profile.privacyFlags.searchVisibility) {
        return null;
      }
      
      return profile;
    } catch (error) {
      // Record metrics
      if (this.metricsService) {
        const latency = (Date.now() - startTime) / 1000;
        this.metricsService.recordProfileReadLatency(latency);
      }
      
      throw error;
    }
  }
  
  async getProfileByHandleWithVisibilityCheck(handle: string): Promise<{ profile: Profile | null; searchVisibilityDisabled: boolean }> {
    // Try to get from cache first
    if (this.cacheService) {
      const cachedResult = await this.cacheService.get<{ profile: Profile | null; searchVisibilityDisabled: boolean }>(`profile:handle:${handle}:visibility`);
      if (cachedResult) {
        return cachedResult;
      }
    }

    const startTime = Date.now();
    try {
      const profile = await this.profileRepository.findByHandle(handle);
      
      // Record metrics
      if (this.metricsService) {
        const latency = (Date.now() - startTime) / 1000;
        this.metricsService.recordProfileReadLatency(latency);
      }
      
      // If profile exists but search visibility is disabled, return that information
      if (profile && !profile.privacyFlags.searchVisibility) {
        const result = { profile: null, searchVisibilityDisabled: true };
        // Cache the result for 5 minutes
        if (this.cacheService) {
          await this.cacheService.set(`profile:handle:${handle}:visibility`, result, 300);
        }
        return result;
      }
      
      const result = { profile, searchVisibilityDisabled: false };
      // Cache the result for 5 minutes
      if (profile && this.cacheService) {
        await this.cacheService.set(`profile:handle:${handle}:visibility`, result, 300);
      }
      
      return result;
    } catch (error) {
      // Record metrics
      if (this.metricsService) {
        const latency = (Date.now() - startTime) / 1000;
        this.metricsService.recordProfileReadLatency(latency);
      }
      
      throw error;
    }
  }

  async updateProfile(id: string, updates: Partial<Profile>): Promise<Profile> {
    return await this.updateProfileInternal(id, updates, null);
  }
  
  async updateProfileWithAuth(id: string, updates: Partial<Profile>, auth_token: string): Promise<Profile> {
    return await this.updateProfileInternal(id, updates, auth_token);
  }
  
  private async updateProfileInternal(id: string, updates: Partial<Profile>, auth_token: string | null): Promise<Profile> {
    // Validate inputs
    if (!id || typeof id !== 'string') {
      throw new Error('Profile ID is required and must be a string');
    }
    
    if (!updates || typeof updates !== 'object') {
      throw new Error('Updates must be an object');
    }
    
    // Validate specific fields if provided
    if (updates.displayName !== undefined) {
      if (typeof updates.displayName !== 'string' || updates.displayName.trim().length === 0) {
        throw new Error('Display name must be a non-empty string');
      }
      
      if (updates.displayName.length > 50) {
        throw new Error('Display name must be less than 50 characters');
      }
    }
    
    if (updates.bio !== undefined) {
      if (typeof updates.bio !== 'string') {
        throw new Error('Bio must be a string');
      }
      
      if (updates.bio.length > 200) {
        throw new Error('Bio must be less than 200 characters');
      }
    }
    
    if (updates.handle !== undefined) {
      throw new Error('Handle cannot be updated directly');
    }
    
    if (updates.privacyFlags !== undefined) {
      if (typeof updates.privacyFlags !== 'object') {
        throw new Error('Privacy flags must be an object');
      }
      
      if (updates.privacyFlags.searchVisibility !== undefined && typeof updates.privacyFlags.searchVisibility !== 'boolean') {
        throw new Error('Search visibility must be a boolean');
      }
      
      if (updates.privacyFlags.profileVisibility !== undefined) {
        const validVisibility = [ProfileVisibility.PUBLIC, ProfileVisibility.FOLLOWERS_ONLY, ProfileVisibility.PRIVATE];
        if (!validVisibility.includes(updates.privacyFlags.profileVisibility)) {
          throw new Error('Profile visibility must be one of: public, followers_only, private');
        }
      }
      
      if (updates.privacyFlags.contactVisibility !== undefined) {
        const validVisibility = [ProfileVisibility.PUBLIC, ProfileVisibility.FOLLOWERS_ONLY, ProfileVisibility.PRIVATE];
        if (!validVisibility.includes(updates.privacyFlags.contactVisibility)) {
          throw new Error('Contact visibility must be one of: public, followers_only, private');
        }
      }
    }

    // Get current profile for versioning
    const currentProfile = await this.profileRepository.findById(id);
    if (!currentProfile) {
      throw new Error('Profile not found');
    }

    // Check if this is a sensitive operation that requires step-up auth
    const isSensitiveOperation = this.isSensitiveOperation(updates);
    if (isSensitiveOperation && auth_token && this.authService) {
      const isAuthValid = await this.authService.verifySensitiveOperationAuth(currentProfile.userId, auth_token);
      if (!isAuthValid) {
        throw new Error('Step-up authentication required for sensitive changes');
      }
    } else if (isSensitiveOperation && !auth_token) {
      throw new Error('Step-up authentication required for sensitive changes');
    }

    // Check rate limit if service is available
    if (this.rateLimitService) {
      // Determine if user is verified (has completed at least KYC level 2)
      const isVerified = await this.isVerifiedUser(currentProfile.userId);
      
      const canEdit = await this.rateLimitService.canEditProfile(
        currentProfile.userId, 
        isVerified
      );
      
      if (!canEdit) {
        // Record metrics
        if (this.metricsService) {
          this.metricsService.incrementRateLimitHitCount();
        }
        
        throw new Error('Profile edit rate limit exceeded');
      }
    }

    // Create version record
    const deltaJson = {};
    Object.keys(updates).forEach(key => {
      if (key in currentProfile) {
        (deltaJson as any)[key] = {
          from: (currentProfile as any)[key],
          to: (updates as any)[key]
        };
      }
    });

    await this.profileRepository.createVersion({
      profileId: id,
      deltaJson,
      version: currentProfile.version + 1
    });

    // Update profile
    const updatedProfile = await this.profileRepository.update(id, {
      ...updates,
      version: currentProfile.version + 1
    });

    // Invalidate cache entries for this profile
    if (this.cacheService) {
      await this.cacheService.delete(`profile:id:${id}`);
      await this.cacheService.delete(`profile:userId:${updatedProfile.userId}`);
      await this.cacheService.delete(`profile:handle:${updatedProfile.handle}`);
      await this.cacheService.delete(`profile:handle:${updatedProfile.handle}:visibility`);
    }

    // Record the edit for rate limiting
    if (this.rateLimitService) {
      await this.rateLimitService.recordProfileEdit(currentProfile.userId);
    }
    
    // Record metrics
    if (this.metricsService) {
      this.metricsService.incrementProfileUpdateCount();
    }

    return updatedProfile;
  }

  async deleteProfile(id: string): Promise<void> {
    // Get current profile to invalidate cache
    const currentProfile = await this.profileRepository.findById(id);
    
    await this.profileRepository.delete(id);
    
    // Invalidate cache entries for this profile
    if (currentProfile && this.cacheService) {
      await this.cacheService.delete(`profile:id:${id}`);
      await this.cacheService.delete(`profile:userId:${currentProfile.userId}`);
      await this.cacheService.delete(`profile:handle:${currentProfile.handle}`);
      await this.cacheService.delete(`profile:handle:${currentProfile.handle}:visibility`);
    }
  }

  async searchProfiles(query: string, limit: number = 50): Promise<Profile[]> {
    return await this.profileRepository.searchProfiles(query, limit);
  }

  async updatePreferences(userId: string, preferences: Partial<Profile['preferences']>): Promise<Profile> {
    const profile = await this.getProfileByUserId(userId);
    if (!profile) {
      throw new Error('Profile not found');
    }

    const updatedProfile = await this.profileRepository.update(profile.id, {
      preferences: {
        ...profile.preferences,
        ...preferences
      }
    });

    // Invalidate cache entries for this profile
    if (this.cacheService) {
      await this.cacheService.delete(`profile:id:${profile.id}`);
      await this.cacheService.delete(`profile:userId:${profile.userId}`);
      await this.cacheService.delete(`profile:handle:${profile.handle}`);
      await this.cacheService.delete(`profile:handle:${profile.handle}:visibility`);
    }

    return updatedProfile;
  }

  async getProfileVersions(profileId: string): Promise<ProfileVersion[]> {
    return await this.profileRepository.getVersions(profileId);
  }

  async isHandleValid(handle: string): Promise<boolean> {
    // Check if handle matches the required pattern
    const handleRegex = /^[a-z0-9._\- ]{3,30}$/;
    return handleRegex.test(handle);
  }

  async isHandleAvailable(handle: string): Promise<boolean> {
    // Check if handle is already taken
    const existingProfile = await this.profileRepository.findByHandle(handle);
    if (existingProfile) {
      return false;
    }

    // Check if handle is reserved
    return !(await this.profileRepository.isHandleReserved(handle));
  }

  async submitKYC(userId: string, providerId: string, kycLevel?: string): Promise<KYCRequest> {
    // Check if profile exists
    const profile = await this.profileRepository.findByUserId(userId);
    if (!profile) {
      throw new Error('Profile not found');
    }

    const request = await this.profileRepository.createKYCRequest({
      userId,
      providerId,
      kycLevel: kycLevel ? kycLevel as KYCLevel : KYCLevel.LEVEL_1, // Default to level 1 if not specified
      status: 'pending',
      resultMeta: {}
    });
    
    return request;
  }

  async getKYCRequest(id: string): Promise<KYCRequest | null> {
    return await this.profileRepository.findKYCRequestById(id);
  }

  async getKYCRequestsByUserId(userId: string): Promise<KYCRequest[]> {
    return await this.profileRepository.findKYCRequestsByUserId(userId);
  }

  async getPendingKYCRequests(): Promise<KYCRequest[]> {
    // In a real implementation, we would query the database for pending KYC requests
    // For now, we'll return an empty array
    return [];
  }

  async updateKYCStatus(id: string, status: string, resultMeta: any): Promise<KYCRequest> {
    // Get the current KYC request to calculate turnaround time
    const currentRequest = await this.profileRepository.findKYCRequestById(id);
    if (!currentRequest) {
      throw new Error('KYC request not found');
    }
    
    const updatedRequest = await this.profileRepository.updateKYCRequest(id, {
      status: status as any,
      resultMeta
    });
    
    // Record metrics for KYC turnaround time
    if (this.metricsService && (status === 'verified' || status === 'rejected')) {
      const turnaroundTime = (updatedRequest.updatedAt.getTime() - currentRequest.createdAt.getTime()) / 1000;
      this.metricsService.recordKYCTurnaroundTime(turnaroundTime);
    }
    
    return updatedRequest;
  }

  async addPayoutAccount(userId: string, encryptedAccountDataRef: string, accountType: string): Promise<PayoutAccount> {
    // Check if profile exists
    const profile = await this.profileRepository.findByUserId(userId);
    if (!profile) {
      throw new Error('Profile not found');
    }

    return await this.profileRepository.createPayoutAccount({
      userId,
      encryptedAccountDataRef,
      accountType,
      status: 'active'
    });
  }

  async getPayoutAccount(id: string): Promise<PayoutAccount | null> {
    return await this.profileRepository.findPayoutAccountById(id);
  }

  async getPayoutAccountsByUserId(userId: string): Promise<PayoutAccount[]> {
    return await this.profileRepository.findPayoutAccountsByUserId(userId);
  }

  async updatePayoutAccount(id: string, updates: Partial<PayoutAccount>): Promise<PayoutAccount> {
    return await this.profileRepository.updatePayoutAccount(id, updates);
  }

  async removePayoutAccount(id: string): Promise<void> {
    await this.profileRepository.deletePayoutAccount(id);
  }

  async getProfileAuditLog(profileId: string): Promise<ProfileVersion[]> {
    return await this.profileRepository.getVersions(profileId);
  }
  
  async exportUserData(userId: string): Promise<any> {
    // Get user's profile
    const profile = await this.profileRepository.findByUserId(userId);
    if (!profile) {
      throw new Error('User profile not found');
    }
    
    // Get user's KYC requests
    const kycRequests = await this.profileRepository.findKYCRequestsByUserId(userId);
    
    // Get user's payout accounts
    const payoutAccounts = await this.profileRepository.findPayoutAccountsByUserId(userId);
    
    // Get profile versions for audit trail
    const profileVersions = await this.profileRepository.getVersions(profile.id);
    
    // Return structured export data
    return {
      profile,
      kycRequests,
      payoutAccounts,
      profileVersions,
      exportTimestamp: new Date().toISOString()
    };
  }
  
  async deleteUserData(userId: string): Promise<void> {
    // Get user's profile
    const profile = await this.profileRepository.findByUserId(userId);
    if (!profile) {
      throw new Error('User profile not found');
    }
    
    // Soft delete the profile (set deleted_at timestamp)
    await this.profileRepository.delete(profile.id);
    
    // Note: In a real implementation, we would also need to:
    // 1. Delete or anonymize related data in other services
    // 2. Notify other services of the deletion request
    // 3. Handle legal hold checks
    // 4. Schedule permanent deletion after retention period
  }
  
  private isSensitiveOperation(updates: Partial<Profile>): boolean {
    // Define which fields are considered sensitive
    const sensitiveFields = ['handle', 'privacyFlags'];
    
    return Object.keys(updates).some(key => sensitiveFields.includes(key));
  }
  
  /**
   * Check if a user is verified (has completed at least KYC level 2)
   * @param userId The user ID to check
   * @returns True if the user is verified, false otherwise
   */
  private async isVerifiedUser(userId: string): Promise<boolean> {
    try {
      // Get all KYC requests for the user
      const kycRequests = await this.profileRepository.findKYCRequestsByUserId(userId);
      
      // Check if any KYC request at level 2 or 3 has been verified
      return kycRequests.some(request => 
        request.status === 'verified' && 
        (request.kycLevel === KYCLevel.LEVEL_2 || request.kycLevel === KYCLevel.LEVEL_3)
      );
    } catch (error) {
      // If there's an error fetching KYC requests, assume user is not verified
      return false;
    }
  }
  
  /**
   * Get the verification level of a user
   * @param userId The user ID to check
   * @returns The highest verification level achieved by the user
   */
  private async getUserVerificationLevel(userId: string): Promise<KYCLevel> {
    try {
      // Get all KYC requests for the user
      const kycRequests = await this.profileRepository.findKYCRequestsByUserId(userId);
      
      // Find the highest verified level
      let highestLevel = KYCLevel.LEVEL_1;
      
      for (const request of kycRequests) {
        if (request.status === 'verified') {
          switch (request.kycLevel) {
            case KYCLevel.LEVEL_3:
              return KYCLevel.LEVEL_3;
            case KYCLevel.LEVEL_2:
              highestLevel = KYCLevel.LEVEL_2;
              break;
            case KYCLevel.LEVEL_1:
              // Keep current highestLevel
              break;
          }
        }
      }
      
      return highestLevel;
    } catch (error) {
      // If there's an error fetching KYC requests, return basic level
      return KYCLevel.LEVEL_1;
    }
  }
  
  /**
   * Check if a user can perform a specific action based on their verification level
   * @param userId The user ID to check
   * @param requiredLevel The minimum verification level required
   * @returns True if the user can perform the action, false otherwise
   */
  private async canUserPerformAction(userId: string, requiredLevel: KYCLevel): Promise<boolean> {
    const userLevel = await this.getUserVerificationLevel(userId);
    
    // Compare levels
    switch (requiredLevel) {
      case KYCLevel.LEVEL_3:
        return userLevel === KYCLevel.LEVEL_3;
      case KYCLevel.LEVEL_2:
        return userLevel === KYCLevel.LEVEL_2 || userLevel === KYCLevel.LEVEL_3;
      case KYCLevel.LEVEL_1:
        return true; // All users can perform level 1 actions
      default:
        return false;
    }
  }
  
  /**
   * Get verification details for a user
   * @param userId The user ID to check
   * @returns Detailed verification information
   */
  async getUserVerificationDetails(userId: string): Promise<{
    isVerified: boolean;
    verificationLevel: KYCLevel;
    highestVerifiedLevel: KYCLevel;
    kycRequests: KYCRequest[];
  }> {
    // Get all KYC requests for the user
    const kycRequests = await this.profileRepository.findKYCRequestsByUserId(userId);
    
    // Find the highest verified level
    let highestVerifiedLevel = KYCLevel.LEVEL_1;
    
    for (const request of kycRequests) {
      if (request.status === 'verified') {
        switch (request.kycLevel) {
          case KYCLevel.LEVEL_3:
            highestVerifiedLevel = KYCLevel.LEVEL_3;
            break;
          case KYCLevel.LEVEL_2:
            if (highestVerifiedLevel !== KYCLevel.LEVEL_3) {
              highestVerifiedLevel = KYCLevel.LEVEL_2;
            }
            break;
          case KYCLevel.LEVEL_1:
            // Keep current highestVerifiedLevel
            break;
        }
      }
    }
    
    // Check if user is considered verified (has at least level 2)
    const isVerified = highestVerifiedLevel === KYCLevel.LEVEL_2 || highestVerifiedLevel === KYCLevel.LEVEL_3;
    
    return {
      isVerified,
      verificationLevel: highestVerifiedLevel,
      highestVerifiedLevel,
      kycRequests
    };
  }

  // Social operations
  async followUser(followerId: string, followingId: string): Promise<Following> {
    // Check if user is trying to follow themselves
    if (followerId === followingId) {
      throw new Error('Cannot follow yourself');
    }

    // Check if user is blocked by the person they're trying to follow
    const isBlocked = await this.profileRepository.isBlocked(followingId, followerId);
    if (isBlocked) {
      throw new Error('You are blocked by this user');
    }

    // Get follower profile for rate limiting
    const followerProfile = await this.profileRepository.findByUserId(followerId);

    // Check rate limit if service is available
    if (this.rateLimitService) {
      // Check follow-specific rate limit
      const canFollow = await this.rateLimitService.canFollowUser(followerId);
      if (!canFollow) {
        throw new Error('Follow rate limit exceeded');
      }
      
      // Also check general profile edit rate limit
      if (followerProfile) {
        const isVerified = await this.isVerifiedUser(followerId);
        const canEdit = await this.rateLimitService.canEditProfile(followerId, isVerified);
        if (!canEdit) {
          throw new Error('Profile edit rate limit exceeded');
        }
      }
    }

    // Follow the user
    const following = await this.profileRepository.followUser(followerId, followingId);

    // Update metrics
    if (this.metricsService) {
      this.metricsService.incrementFollowCount();
    }

    // Record the follow for rate limiting
    if (this.rateLimitService) {
      await this.rateLimitService.recordFollow(followerId);
      if (followerProfile) {
        await this.rateLimitService.recordProfileEdit(followerId);
      }
    }

    // Update follower/following counts
    await this.updateFollowCounts(followerId, followingId, 'follow');

    return following;
  }

  async unfollowUser(followerId: string, followingId: string): Promise<void> {
    // Unfollow the user
    await this.profileRepository.unfollowUser(followerId, followingId);

    // Update follower/following counts
    await this.updateFollowCounts(followerId, followingId, 'unfollow');
  }

  async getFollowers(userId: string, limit: number = 50): Promise<Following[]> {
    return await this.profileRepository.getFollowers(userId, limit);
  }

  async getFollowing(userId: string, limit: number = 50): Promise<Following[]> {
    return await this.profileRepository.getFollowing(userId, limit);
  }

  async isFollowing(followerId: string, followingId: string): Promise<boolean> {
    return await this.profileRepository.isFollowing(followerId, followingId);
  }

  // Blocking operations
  async blockUser(blockerId: string, blockedId: string): Promise<Blocking> {
    // Check if user is trying to block themselves
    if (blockerId === blockedId) {
      throw new Error('Cannot block yourself');
    }

    // Block the user
    const blocking = await this.profileRepository.blockUser(blockerId, blockedId);

    // If the blocker was following the blocked user, unfollow them
    const isFollowing = await this.profileRepository.isFollowing(blockerId, blockedId);
    if (isFollowing) {
      await this.profileRepository.unfollowUser(blockerId, blockedId);
      // Update follower/following counts
      await this.updateFollowCounts(blockerId, blockedId, 'unfollow');
    }

    // If the blocked user was following the blocker, unfollow them
    const isFollowed = await this.profileRepository.isFollowing(blockedId, blockerId);
    if (isFollowed) {
      await this.profileRepository.unfollowUser(blockedId, blockerId);
      // Update follower/following counts
      await this.updateFollowCounts(blockedId, blockerId, 'unfollow');
    }

    return blocking;
  }

  async unblockUser(blockerId: string, blockedId: string): Promise<void> {
    await this.profileRepository.unblockUser(blockerId, blockedId);
  }

  async getBlockedUsers(blockerId: string): Promise<Blocking[]> {
    return await this.profileRepository.getBlockedUsers(blockerId);
  }

  async isBlocked(blockerId: string, blockedId: string): Promise<boolean> {
    return await this.profileRepository.isBlocked(blockerId, blockedId);
  }

  // Profile completeness operations
  async calculateProfileCompleteness(profileId: string): Promise<ProfileCompleteness> {
    return await this.profileRepository.calculateProfileCompleteness(profileId);
  }

  async getProfileCompleteness(profileId: string): Promise<ProfileCompleteness | null> {
    return await this.profileRepository.getProfileCompleteness(profileId);
  }

  /**
   * Update follower/following counts for both users
   */
  private async updateFollowCounts(followerId: string, followingId: string, action: 'follow' | 'unfollow'): Promise<void> {
    try {
      // Update follower's following count
      const followerProfile = await this.profileRepository.findByUserId(followerId);
      if (followerProfile) {
        const followingCount = action === 'follow' 
          ? followerProfile.metricsSnapshot.followingCount + 1 
          : Math.max(0, followerProfile.metricsSnapshot.followingCount - 1);
        
        await this.profileRepository.update(followerProfile.id, {
          metricsSnapshot: {
            ...followerProfile.metricsSnapshot,
            followingCount
          }
        });
        
        // Invalidate cache
        if (this.cacheService) {
          await this.cacheService.delete(`profile:id:${followerProfile.id}`);
          await this.cacheService.delete(`profile:userId:${followerProfile.userId}`);
          await this.cacheService.delete(`profile:handle:${followerProfile.handle}`);
        }
      }

      // Update followed user's followers count
      const followingProfile = await this.profileRepository.findByUserId(followingId);
      if (followingProfile) {
        const followersCount = action === 'follow' 
          ? followingProfile.metricsSnapshot.followersCount + 1 
          : Math.max(0, followingProfile.metricsSnapshot.followersCount - 1);
        
        await this.profileRepository.update(followingProfile.id, {
          metricsSnapshot: {
            ...followingProfile.metricsSnapshot,
            followersCount
          }
        });
        
        // Invalidate cache
        if (this.cacheService) {
          await this.cacheService.delete(`profile:id:${followingProfile.id}`);
          await this.cacheService.delete(`profile:userId:${followingProfile.userId}`);
          await this.cacheService.delete(`profile:handle:${followingProfile.handle}`);
        }
      }
    } catch (error) {
      // Log error but don't fail the operation
      console.error('Error updating follow counts:', error);
    }
  }
  
  /**
   * Check if a user can view another user's profile based on privacy settings
   * @param viewerId The ID of the user trying to view the profile
   * @param profileUserId The ID of the user whose profile is being viewed
   * @returns True if the viewer can see the profile, false otherwise
   */
  private async canViewProfile(viewerId: string, profileUserId: string): Promise<boolean> {
    // Get the profile owner's profile
    const profileOwnerProfile = await this.profileRepository.findByUserId(profileUserId);
    if (!profileOwnerProfile) {
      return false;
    }
    
    // Get the viewer's profile
    const viewerProfile = await this.profileRepository.findByUserId(viewerId);
    
    // Check if viewer is the profile owner
    if (viewerId === profileUserId) {
      return true;
    }
    
    // Check if viewer is blocked by profile owner
    const isBlocked = await this.profileRepository.isBlocked(profileUserId, viewerId);
    if (isBlocked) {
      return false;
    }
    
    // Check profile visibility based on privacy settings
    const visibility = profileOwnerProfile.privacyFlags.profileVisibility;
    
    switch (visibility) {
      case ProfileVisibility.PUBLIC:
        return true;
      case ProfileVisibility.FOLLOWERS_ONLY:
        // Check if viewer is following profile owner
        return await this.profileRepository.isFollowing(viewerId, profileUserId);
      case ProfileVisibility.PRIVATE:
        return false;
      default:
        return false;
    }
  }
  
  /**
   * Check if a user can contact another user based on privacy settings
   * @param contactorId The ID of the user trying to contact
   * @param contacteeUserId The ID of the user being contacted
   * @returns True if the contactor can contact the user, false otherwise
   */
  private async canContactUser(contactorId: string, contacteeUserId: string): Promise<boolean> {
    // Get the contactee's profile
    const contacteeProfile = await this.profileRepository.findByUserId(contacteeUserId);
    if (!contacteeProfile) {
      return false;
    }
    
    // Check if contactor is the contactee
    if (contactorId === contacteeUserId) {
      return true;
    }
    
    // Check if contactor is blocked by contactee
    const isBlocked = await this.profileRepository.isBlocked(contacteeUserId, contactorId);
    if (isBlocked) {
      return false;
    }
    
    // Check contact visibility based on privacy settings
    const visibility = contacteeProfile.privacyFlags.contactVisibility;
    
    switch (visibility) {
      case ProfileVisibility.PUBLIC:
        return true;
      case ProfileVisibility.FOLLOWERS_ONLY:
        // Check if contactor is following contactee
        return await this.profileRepository.isFollowing(contactorId, contacteeUserId);
      case ProfileVisibility.PRIVATE:
        return false;
      default:
        return false;
    }
  }
  
  /**
   * Get a user's profile with privacy controls applied
   * @param profileId The ID of the profile to retrieve
   * @param viewerId The ID of the user viewing the profile (optional)
   * @returns The profile with privacy-restricted fields filtered out, or null if not accessible
   */
  async getProfileByIdWithPrivacy(profileId: string, viewerId?: string): Promise<Profile | null> {
    const profile = await this.profileRepository.findById(profileId);
    if (!profile) {
      return null;
    }
    
    // If no viewer specified, apply public privacy settings
    if (!viewerId) {
      if (profile.privacyFlags.profileVisibility !== ProfileVisibility.PUBLIC) {
        return null;
      }
      // Return a restricted version of the profile for public viewing
      return this.applyPublicPrivacyFilter(profile);
    }
    
    // Check if viewer can view the profile
    const canView = await this.canViewProfile(viewerId, profile.userId);
    if (!canView) {
      return null;
    }
    
    // If viewer can view, return the full profile
    return profile;
  }
  
  async canUserReadProfile(userId: string, profileOwnerId: string, profileVisibility: 'public' | 'followers_only' | 'private'): Promise<boolean> {
    if (this.rbacService) {
      return await this.rbacService.canReadProfile(userId, profileOwnerId, profileVisibility);
    }
    
    // Fallback to basic privacy controls if RBAC service is not available
    return await this.canViewProfile(userId, profileOwnerId);
  }
  
  async canUserUpdateProfile(userId: string, profileOwnerId: string): Promise<boolean> {
    if (this.rbacService) {
      return await this.rbacService.canUpdateProfile(userId, profileOwnerId);
    }
    
    // Fallback to basic check if RBAC service is not available
    return userId === profileOwnerId;
  }
  
  async canUserDeleteProfile(userId: string, profileOwnerId: string): Promise<boolean> {
    if (this.rbacService) {
      return await this.rbacService.canDeleteProfile(userId, profileOwnerId);
    }
    
    // Fallback to basic check if RBAC service is not available
    return userId === profileOwnerId;
  }
  
  async canUserFollowUser(userId: string, targetUserId: string): Promise<boolean> {
    if (this.rbacService) {
      return await this.rbacService.canFollowUser(userId, targetUserId);
    }
    
    // Fallback to basic check if RBAC service is not available
    return userId !== targetUserId;
  }
  
  async canUserBlockUser(userId: string, targetUserId: string): Promise<boolean> {
    if (this.rbacService) {
      return await this.rbacService.canBlockUser(userId, targetUserId);
    }
    
    // Fallback to basic check if RBAC service is not available
    return userId !== targetUserId;
  }
  
  async canUserContactUser(userId: string, targetUserId: string): Promise<boolean> {
    if (this.rbacService) {
      return await this.rbacService.canContactUser(userId, targetUserId);
    }
    
    // Fallback to basic privacy controls if RBAC service is not available
    return await this.canContactUser(userId, targetUserId);
  }
  
  /**
   * Apply public privacy filter to a profile
   * @param profile The profile to filter
   * @returns A version of the profile with private information removed
   */
  private applyPublicPrivacyFilter(profile: Profile): Profile {
    // For public viewing, we might want to restrict certain sensitive information
    // This is a simplified implementation - in a real system, this would be more complex
    return {
      ...profile,
      // We might want to exclude certain fields for public viewing
      // For now, we'll just return the profile as is, but in a real implementation
      // we might exclude things like email, phone, etc.
    };
  }

  // Persona-related operations
  async createPersonaForUser(userId: string, name: string, handle: string, type: PersonaType, isDefault: boolean = false): Promise<Persona> {
    // This would typically delegate to a PersonaService
    // For now, we'll create a basic implementation
    
    // Validate inputs
    if (!userId || typeof userId !== 'string') {
      throw new Error('User ID is required and must be a string');
    }
    
    if (!name || typeof name !== 'string' || name.trim().length === 0) {
      throw new Error('Name is required and must be a non-empty string');
    }
    
    if (!handle || typeof handle !== 'string' || handle.trim().length === 0) {
      throw new Error('Handle is required and must be a non-empty string');
    }
    
    if (handle.length < 3 || handle.length > 30) {
      throw new Error('Handle must be between 3 and 30 characters');
    }

    // Create a persona object
    const persona: Persona = {
      id: this.generateId(),
      userId,
      name,
      handle,
      type,
      isDefault,
      isActive: true,
      privacySettings: {
        searchVisibility: type !== PersonaType.ANONYMOUS,
        profileVisibility: type === PersonaType.PUBLIC ? ProfileVisibility.PUBLIC : 
                         type === PersonaType.CLOSE_CIRCLE ? ProfileVisibility.FOLLOWERS_ONLY : ProfileVisibility.PRIVATE,
        contactVisibility: type === PersonaType.PUBLIC ? ProfileVisibility.PUBLIC : 
                          type === PersonaType.CLOSE_CIRCLE ? ProfileVisibility.FOLLOWERS_ONLY : ProfileVisibility.PRIVATE,
        contentVisibility: type === PersonaType.PUBLIC ? ProfileVisibility.PUBLIC : 
                           type === PersonaType.CLOSE_CIRCLE ? ProfileVisibility.FOLLOWERS_ONLY : ProfileVisibility.PRIVATE,
        dataCollection: {
          location: true,
          deviceInfo: true,
          browsingHistory: type !== PersonaType.ANONYMOUS,
          interactionData: type !== PersonaType.ANONYMOUS
        },
        permissions: {}
      },
      feedSettings: {
        contentTypes: ['post', 'comment', 'reaction'],
        filters: {},
        sorting: 'chronological',
        visibility: type === PersonaType.PUBLIC ? 'public' : 
                   type === PersonaType.CLOSE_CIRCLE ? 'close_circle' : 'private'
      },
      createdAt: new Date(),
      updatedAt: new Date()
    };

    // In a real implementation, we would save this to the database
    // For now, we'll just return the persona object

    // Record metrics
    if (this.metricsService) {
      this.metricsService.incrementProfileUpdateCount();
    }

    return persona;
  }

  async getPersonaById(personaId: string): Promise<Persona | null> {
    // In a real implementation, we would fetch from the database
    // For now, we'll return null
    return null;
  }

  async getPersonasForUser(userId: string): Promise<Persona[]> {
    // In a real implementation, we would fetch from the database
    // For now, we'll return an empty array
    return [];
  }

  async getActivePersonaForUser(userId: string): Promise<Persona | null> {
    // Get all personas for the user
    const personas = await this.getPersonasForUser(userId);
    
    // Return the default persona, or the first active persona if no default exists
    return personas.find(p => p.isDefault && p.isActive) || 
           personas.find(p => p.isActive) || 
           null;
  }

  async switchPersonaForUser(userId: string, personaId: string): Promise<Persona> {
    // Get all personas for the user
    const personas = await this.getPersonasForUser(userId);
    
    // Find the target persona
    const targetPersona = personas.find(p => p.id === personaId && p.userId === userId);
    if (!targetPersona) {
      throw new Error('Persona not found for user');
    }

    // In a real implementation, we would update session context
    // For now, we'll just return the target persona

    // Record metrics
    if (this.metricsService) {
      this.metricsService.incrementProfileUpdateCount();
    }

    return targetPersona;
  }

  async updatePersonaPrivacy(personaId: string, privacySettings: any): Promise<Persona> {
    // Get current persona
    const currentPersona = await this.getPersonaById(personaId);
    if (!currentPersona) {
      throw new Error('Persona not found');
    }

    // Update privacy settings
    const updatedPersona: Persona = {
      ...currentPersona,
      privacySettings: {
        ...currentPersona.privacySettings,
        ...privacySettings
      },
      updatedAt: new Date()
    };

    // In a real implementation, we would save to the database
    // For now, we'll just return the updated object

    // Record metrics
    if (this.metricsService) {
      this.metricsService.incrementProfileUpdateCount();
    }

    return updatedPersona;
  }

  async setPersonaInvisibleMode(personaId: string, enabled: boolean): Promise<boolean> {
    // Get current persona
    const currentPersona = await this.getPersonaById(personaId);
    if (!currentPersona) {
      throw new Error('Persona not found');
    }

    // Update the persona's search visibility based on invisible mode
    const updatedPrivacySettings = {
      ...currentPersona.privacySettings,
      searchVisibility: !enabled
    };

    await this.updatePersonaPrivacy(personaId, updatedPrivacySettings);

    // Record metrics
    if (this.metricsService) {
      this.metricsService.incrementProfileUpdateCount();
    }

    return enabled;
  }

  async getPersonaInvisibleMode(personaId: string): Promise<boolean> {
    const persona = await this.getPersonaById(personaId);
    return persona ? !persona.privacySettings.searchVisibility : false;
  }

  async getPrivacyDashboardForUser(userId: string, personaId: string): Promise<any> {
    // Get persona to verify it belongs to the user
    const persona = await this.getPersonaById(personaId);
    if (!persona || persona.userId !== userId) {
      throw new Error('Persona not found or does not belong to user');
    }

    // Create dashboard from persona's privacy settings
    const dashboard = {
      id: this.generateId(),
      userId,
      personaId,
      permissions: persona.privacySettings.permissions,
      lastAccessTimestamps: {}, // This would come from actual access logs
      activeDataIngestion: this.getActiveDataIngestion(persona.privacySettings),
      createdAt: persona.createdAt,
      updatedAt: persona.updatedAt
    };

    return dashboard;
  }

  async updatePrivacyDashboardForUser(userId: string, personaId: string, permissions: Record<string, boolean>): Promise<any> {
    // Get persona to verify it belongs to the user
    const persona = await this.getPersonaById(personaId);
    if (!persona || persona.userId !== userId) {
      throw new Error('Persona not found or does not belong to user');
    }

    // Update privacy settings with new permissions
    const updatedPrivacySettings = {
      ...persona.privacySettings,
      permissions
    };

    await this.updatePersonaPrivacy(personaId, updatedPrivacySettings);

    // Create updated dashboard
    const dashboard = {
      id: this.generateId(),
      userId,
      personaId,
      permissions,
      lastAccessTimestamps: {}, // This would come from actual access logs
      activeDataIngestion: this.getActiveDataIngestion(updatedPrivacySettings),
      createdAt: persona.createdAt,
      updatedAt: new Date()
    };

    // Record metrics
    if (this.metricsService) {
      this.metricsService.incrementProfileUpdateCount();
    }

    return dashboard;
  }

  async enforcePermissionRevocation(personaId: string, permissionName: string): Promise<void> {
    // Get current persona
    const persona = await this.getPersonaById(personaId);
    if (!persona) {
      throw new Error('Persona not found');
    }

    // Update privacy settings to remove the permission
    const updatedPrivacySettings = {
      ...persona.privacySettings,
      permissions: {
        ...persona.privacySettings.permissions,
        [permissionName]: false
      }
    };

    await this.updatePersonaPrivacy(personaId, updatedPrivacySettings);

    // Log the enforcement action
    if (this.metricsService) {
      this.metricsService.incrementProfileUpdateCount();
    }

    // In a real implementation, we would also:
    // 1. Stop any ongoing data collection related to this permission
    // 2. Remove any cached data that was collected under this permission
    // 3. Notify other services to stop processing data for this permission
    // 4. Update any active sessions or connections that relied on this permission
  }

  private generateId(): string {
    // Generate a UUID v4
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
      const r = Math.random() * 16 | 0;
      const v = c == 'x' ? r : (r & 0x3 | 0x8);
      return v.toString(16);
    });
  }

  private getActiveDataIngestion(privacySettings: any): string[] {
    const activeIngestion: string[] = [];
    
    if (privacySettings.dataCollection?.location) {
      activeIngestion.push('location');
    }
    
    if (privacySettings.dataCollection?.deviceInfo) {
      activeIngestion.push('device_info');
    }
    
    if (privacySettings.dataCollection?.browsingHistory) {
      activeIngestion.push('browsing_history');
    }
    
    if (privacySettings.dataCollection?.interactionData) {
      activeIngestion.push('interaction_data');
    }
    
    return activeIngestion;
  }
}