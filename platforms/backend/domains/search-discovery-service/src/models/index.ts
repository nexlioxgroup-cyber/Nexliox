// Search result model
export interface SearchResult {
  id: string;
  type: 'user' | 'content' | 'post' | 'story' | 'product' | 'event' | 'group' | 'hashtag';
  title: string;
  description: string;
  content?: string; // For content types
  authorId?: string;
  authorName?: string;
  mediaUrl?: string;
  tags: string[];
  score: number; // Relevance score
  createdAt: Date;
  updatedAt: Date;
  highlight?: Record<string, string[]>; // Highlighted text snippets
}

// Search query model
export interface SearchQuery {
  query: string;
  filters?: {
    types?: ('user' | 'content' | 'post' | 'story' | 'product' | 'event' | 'group' | 'hashtag')[];
    authorId?: string;
    dateRange?: { start: Date; end: Date };
    tags?: string[];
    privacy?: 'public' | 'friends' | 'persona_only' | 'private';
  };
  sort?: {
    field: 'relevance' | 'date' | 'popularity';
    order: 'asc' | 'desc';
  };
  page: number;
  limit: number;
}

// Search suggestion model
export interface SearchSuggestion {
  id: string;
  text: string;
  type: 'query' | 'hashtag' | 'user' | 'trending';
  score: number;
  createdAt: Date;
}

// Search index model
export interface SearchIndex {
  id: string;
  type: 'user' | 'content' | 'post' | 'story' | 'product' | 'event' | 'group' | 'hashtag';
  content: string; // Full text content for searching
  metadata: Record<string, any>; // Additional searchable fields
  createdAt: Date;
  updatedAt: Date;
}