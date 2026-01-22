export interface Community {
  id: string;
  name: string;
  description: string;
  ownerId: string;
  visibility: 'public' | 'private' | 'premium';
  memberCount: number;
  postCount: number;
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date;
}

export interface CommunityMembership {
  id: string;
  communityId: string;
  userId: string;
  role: 'member' | 'moderator' | 'admin';
  joinedAt: Date;
  leftAt?: Date;
}