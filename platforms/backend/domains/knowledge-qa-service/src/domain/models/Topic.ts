export interface Topic {
  id: string;
  name: string;
  description: string;
  followersCount: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateTopicInput {
  name: string;
  description: string;
}

export interface UpdateTopicInput {
  id: string;
  name?: string;
  description?: string;
  followersCount?: number;
}