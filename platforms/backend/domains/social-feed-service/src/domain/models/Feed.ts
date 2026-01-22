export interface Feed {
  id: string;
  userId: string;
  feedType: 'home' | 'user' | 'community' | 'materialized';
  postIds: string[];
  lastUpdated: Date;
}