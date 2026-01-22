/**
 * Represents a follow request in the social graph.
 * Follow requests are used when a user wants to follow another user who has private account settings.
 */
export interface FollowRequest {
  /** Unique identifier for the follow request */
  id: string;
  
  /** ID of the user who initiated the follow request */
  fromUserId: string;
  
  /** ID of the user who is the target of the follow request */
  toUserId: string;
  
  /** Status of the follow request: pending, accepted, rejected, or expired */
  status: 'pending' | 'accepted' | 'rejected' | 'expired';
  
  /** Optional expiration timestamp for the follow request */
  expiresAt?: Date;
  
  /** Timestamp when the follow request was created */
  createdAt: Date;
  
  /** Timestamp when the follow request was last updated */
  updatedAt: Date;
}