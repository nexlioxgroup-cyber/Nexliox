export interface RBACService {
  /**
   * Check if a user has permission to read a profile
   * @param userId The user ID requesting access
   * @param profileOwnerId The user ID who owns the profile
   * @param profileVisibility The visibility setting of the profile
   * @returns True if the user has permission to read the profile, false otherwise
   */
  canReadProfile(userId: string, profileOwnerId: string, profileVisibility: 'public' | 'followers_only' | 'private'): Promise<boolean>;
  
  /**
   * Check if a user has permission to update a profile
   * @param userId The user ID requesting access
   * @param profileOwnerId The user ID who owns the profile
   * @returns True if the user has permission to update the profile, false otherwise
   */
  canUpdateProfile(userId: string, profileOwnerId: string): Promise<boolean>;
  
  /**
   * Check if a user has permission to delete a profile
   * @param userId The user ID requesting access
   * @param profileOwnerId The user ID who owns the profile
   * @returns True if the user has permission to delete the profile, false otherwise
   */
  canDeleteProfile(userId: string, profileOwnerId: string): Promise<boolean>;
  
  /**
   * Check if a user has permission to read audit logs
   * @param userId The user ID requesting access
   * @param profileOwnerId The user ID who owns the profile
   * @returns True if the user has permission to read audit logs, false otherwise
   */
  canReadAuditLogs(userId: string, profileOwnerId: string): Promise<boolean>;
  
  /**
   * Check if a user has permission to follow another user
   * @param userId The user ID requesting to follow
   * @param targetUserId The user ID being followed
   * @returns True if the user has permission to follow, false otherwise
   */
  canFollowUser(userId: string, targetUserId: string): Promise<boolean>;
  
  /**
   * Check if a user has permission to block another user
   * @param userId The user ID requesting to block
   * @param targetUserId The user ID being blocked
   * @returns True if the user has permission to block, false otherwise
   */
  canBlockUser(userId: string, targetUserId: string): Promise<boolean>;
  
  /**
   * Check if a user has permission to contact another user
   * @param userId The user ID requesting to contact
   * @param targetUserId The user ID being contacted
   * @returns True if the user has permission to contact, false otherwise
   */
  canContactUser(userId: string, targetUserId: string): Promise<boolean>;
  
  /**
   * Check if a user has admin privileges
   * @param userId The user ID to check
   * @returns True if the user has admin privileges, false otherwise
   */
  isAdmin(userId: string): Promise<boolean>;
  
  /**
   * Get the role of a user
   * @param userId The user ID to check
   * @returns The role of the user
   */
  getUserRole(userId: string): Promise<'admin' | 'moderator' | 'user' | 'guest'>;
}