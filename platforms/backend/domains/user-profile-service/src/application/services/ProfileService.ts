import { Profile, ProfileVersion, KYCRequest, PayoutAccount, Following, Blocking, ProfileCompleteness } from '../../domain/models/Profile';
import { KYCLevel, PersonaType } from '../../domain/models/Profile';
import { Persona } from '../../domain/models/Persona';
import { RateLimitService } from './RateLimitService';
import { AuthService } from './AuthService';
import { CryptoService } from './CryptoService';
import { RBACService } from './RBACService';
import { MetricsService } from './MetricsService';
import { CacheService } from './CacheService';

export interface ProfileService {
  // Service dependency setters
  setRateLimitService(rateLimitService: RateLimitService): void;
  setAuthService(authService: AuthService): void;
  setCryptoService(cryptoService: CryptoService): void;
  setRBACService(rbacService: RBACService): void;
  setMetricsService(metricsService: MetricsService): void;
  setCacheService(cacheService: CacheService): void;

  // Profile operations
  createProfile(userId: string, handle: string, displayName: string, bio: string): Promise<Profile>;
  getProfileById(id: string): Promise<Profile | null>;
  getProfileByIdWithPrivacy(id: string, viewerId?: string): Promise<Profile | null>;
  getProfileByUserId(userId: string): Promise<Profile | null>;
  getProfileByHandle(handle: string): Promise<Profile | null>;
  getProfileByHandleWithVisibilityCheck(handle: string): Promise<{ profile: Profile | null; searchVisibilityDisabled: boolean }>;
  updateProfile(id: string, updates: Partial<Profile>): Promise<Profile>;
  updateProfileWithAuth(id: string, updates: Partial<Profile>, auth_token: string): Promise<Profile>;
  deleteProfile(id: string): Promise<void>;
  searchProfiles(query: string, limit?: number): Promise<Profile[]>;
  updatePreferences(userId: string, preferences: Partial<Profile['preferences']>): Promise<Profile>;
  
  // RBAC operations
  canUserReadProfile(userId: string, profileOwnerId: string, profileVisibility: 'public' | 'followers_only' | 'private'): Promise<boolean>;
  canUserUpdateProfile(userId: string, profileOwnerId: string): Promise<boolean>;
  canUserDeleteProfile(userId: string, profileOwnerId: string): Promise<boolean>;
  canUserFollowUser(userId: string, targetUserId: string): Promise<boolean>;
  canUserBlockUser(userId: string, targetUserId: string): Promise<boolean>;
  canUserContactUser(userId: string, targetUserId: string): Promise<boolean>;

  // Profile version operations
  getProfileVersions(profileId: string): Promise<ProfileVersion[]>;

  // Handle validation
  isHandleValid(handle: string): Promise<boolean>;
  isHandleAvailable(handle: string): Promise<boolean>;

  // KYC operations
  submitKYC(userId: string, providerId: string, kycLevel?: string): Promise<KYCRequest>;
  getKYCRequest(id: string): Promise<KYCRequest | null>;
  getKYCRequestsByUserId(userId: string): Promise<KYCRequest[]>;
  getPendingKYCRequests(): Promise<KYCRequest[]>;
  updateKYCStatus(id: string, status: string, resultMeta: any): Promise<KYCRequest>;
  getUserVerificationDetails(userId: string): Promise<{
    isVerified: boolean;
    verificationLevel: KYCLevel;
    highestVerifiedLevel: KYCLevel;
    kycRequests: KYCRequest[];
  }>;

  // Payout account operations
  addPayoutAccount(userId: string, encryptedAccountDataRef: string, accountType: string): Promise<PayoutAccount>;
  getPayoutAccount(id: string): Promise<PayoutAccount | null>;
  getPayoutAccountsByUserId(userId: string): Promise<PayoutAccount[]>;
  updatePayoutAccount(id: string, updates: Partial<PayoutAccount>): Promise<PayoutAccount>;
  removePayoutAccount(id: string): Promise<void>;

  // Audit and compliance operations
  getProfileAuditLog(profileId: string): Promise<ProfileVersion[]>;
  exportUserData(userId: string): Promise<any>;
  deleteUserData(userId: string): Promise<void>;

  // Social operations
  followUser(followerId: string, followingId: string): Promise<Following>;
  unfollowUser(followerId: string, followingId: string): Promise<void>;
  getFollowers(userId: string, limit?: number): Promise<Following[]>;
  getFollowing(userId: string, limit?: number): Promise<Following[]>;
  isFollowing(followerId: string, followingId: string): Promise<boolean>;

  // Blocking operations
  blockUser(blockerId: string, blockedId: string): Promise<Blocking>;
  unblockUser(blockerId: string, blockedId: string): Promise<void>;
  getBlockedUsers(blockerId: string): Promise<Blocking[]>;
  isBlocked(blockerId: string, blockedId: string): Promise<boolean>;

  // Profile completeness operations
  calculateProfileCompleteness(profileId: string): Promise<ProfileCompleteness>;
  getProfileCompleteness(profileId: string): Promise<ProfileCompleteness | null>;

  // Persona-related operations
  createPersonaForUser(userId: string, name: string, handle: string, type: PersonaType, isDefault?: boolean): Promise<Persona>;
  getPersonaById(personaId: string): Promise<Persona | null>;
  getPersonasForUser(userId: string): Promise<Persona[]>;
  getActivePersonaForUser(userId: string): Promise<Persona | null>;
  switchPersonaForUser(userId: string, personaId: string): Promise<Persona>;
  updatePersonaPrivacy(personaId: string, privacySettings: any): Promise<Persona>;
  setPersonaInvisibleMode(personaId: string, enabled: boolean): Promise<boolean>;
  getPersonaInvisibleMode(personaId: string): Promise<boolean>;
  getPrivacyDashboardForUser(userId: string, personaId: string): Promise<any>;
  updatePrivacyDashboardForUser(userId: string, personaId: string, permissions: Record<string, boolean>): Promise<any>;
  enforcePermissionRevocation(personaId: string, permissionName: string): Promise<void>;
}