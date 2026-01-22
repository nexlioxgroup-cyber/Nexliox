import { Profile, ProfileVersion, KYCRequest, PayoutAccount, ReservedHandle, Following, Blocking, ProfileCompleteness } from '../models/Profile';

export interface ProfileRepository {
  // Profile operations
  create(profile: Omit<Profile, 'id' | 'createdAt' | 'updatedAt' | 'deletedAt'>): Promise<Profile>;
  findById(id: string): Promise<Profile | null>;
  findByUserId(userId: string): Promise<Profile | null>;
  findByHandle(handle: string): Promise<Profile | null>;
  update(id: string, updates: Partial<Profile>): Promise<Profile>;
  delete(id: string): Promise<void>;
  findAll(): Promise<Profile[]>;
  searchProfiles(query: string, limit?: number): Promise<Profile[]>;
  
  // Profile version operations
  createVersion(version: Omit<ProfileVersion, 'id' | 'createdAt'>): Promise<ProfileVersion>;
  getVersions(profileId: string): Promise<ProfileVersion[]>;
  
  // KYC operations
  createKYCRequest(request: Omit<KYCRequest, 'id' | 'createdAt' | 'updatedAt'>): Promise<KYCRequest>;
  findKYCRequestById(id: string): Promise<KYCRequest | null>;
  findKYCRequestsByUserId(userId: string): Promise<KYCRequest[]>;
  updateKYCRequest(id: string, updates: Partial<KYCRequest>): Promise<KYCRequest>;
  
  // Payout account operations
  createPayoutAccount(account: Omit<PayoutAccount, 'id' | 'createdAt' | 'updatedAt'>): Promise<PayoutAccount>;
  findPayoutAccountById(id: string): Promise<PayoutAccount | null>;
  findPayoutAccountsByUserId(userId: string): Promise<PayoutAccount[]>;
  updatePayoutAccount(id: string, updates: Partial<PayoutAccount>): Promise<PayoutAccount>;
  deletePayoutAccount(id: string): Promise<void>;
  
  // Reserved handle operations
  createReservedHandle(handle: Omit<ReservedHandle, 'id' | 'createdAt'>): Promise<ReservedHandle>;
  findReservedHandle(handle: string): Promise<ReservedHandle | null>;
  isHandleReserved(handle: string): Promise<boolean>;
  releaseReservedHandle(handle: string): Promise<void>;
  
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
}