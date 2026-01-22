// Edge model representing a relationship between users
export interface Edge {
  id: string;
  sourceUserId: string;
  sourceUserPersonaId: string;
  targetUserId: string;
  targetUserPersonaId: string;
  relationshipType: 'follow' | 'friend' | 'family' | 'colleague' | 'acquaintance' | 'block' | 'mute';
  status: 'pending' | 'accepted' | 'declined' | 'blocked' | 'muted';
  createdAt: Date;
  updatedAt: Date;
  expiresAt?: Date; // For temporary relationships
}

// Follow request model
export interface FollowRequest {
  id: string;
  requesterId: string;
  requesterPersonaId: string;
  targetUserId: string;
  targetUserPersonaId: string;
  status: 'pending' | 'accepted' | 'declined' | 'cancelled';
  privacySetting: 'public' | 'followers' | 'private';
  createdAt: Date;
  updatedAt: Date;
  expiresAt?: Date;
}

// Connection counter model
export interface ConnectionCounter {
  id: string;
  userId: string;
  followersCount: number;
  followingCount: number;
  friendsCount: number;
  createdAt: Date;
  updatedAt: Date;
}

// Relationship audit model
export interface RelationshipAudit {
  id: string;
  edgeId: string;
  sourceUserId: string;
  targetUserId: string;
  action: 'created' | 'updated' | 'deleted' | 'blocked' | 'unblocked' | 'muted' | 'unmuted';
  previousStatus?: string;
  newStatus?: string;
  reason?: string;
  createdAt: Date;
}