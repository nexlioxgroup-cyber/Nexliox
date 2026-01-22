// Question model
export interface Question {
  id: string;
  title: string;
  content: string;
  authorId: string;
  authorName: string;
  categoryId?: string;
  tags: string[];
  status: 'draft' | 'published' | 'archived' | 'deleted';
  isAnswered: boolean;
  isResolved: boolean;
  viewsCount: number;
  upvotesCount: number;
  downvotesCount: number;
  answersCount: number;
  commentsCount: number;
  isPinned: boolean;
  isFeatured: boolean;
  isLocked: boolean;
  acceptedAnswerId?: string;
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date;
}

// Answer model
export interface Answer {
  id: string;
  questionId: string;
  content: string;
  authorId: string;
  authorName: string;
  isAccepted: boolean;
  upvotesCount: number;
  downvotesCount: number;
  commentsCount: number;
  isPinned: boolean;
  isOfficial: boolean; // For answers from verified experts/moderators
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date;
}

// Comment model
export interface Comment {
  id: string;
  parentId: string; // Can be questionId or answerId
  parentType: 'question' | 'answer';
  content: string;
  authorId: string;
  authorName: string;
  upvotesCount: number;
  downvotesCount: number;
  isPinned: boolean;
  isOfficial: boolean;
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date;
}

// Question Category model
export interface QuestionCategory {
  id: string;
  name: string;
  description: string;
  icon?: string;
  color: string;
  parentCategoryId?: string;
  isDefault: boolean;
  questionCount: number;
  createdAt: Date;
  updatedAt: Date;
}

// Question Tag model
export interface QuestionTag {
  id: string;
  name: string;
  description?: string;
  usageCount: number;
  isModerated: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// Vote model
export interface Vote {
  id: string;
  userId: string;
  targetId: string;
  targetType: 'question' | 'answer' | 'comment';
  voteType: 'up' | 'down';
  createdAt: Date;
  updatedAt: Date;
}

// Knowledge Base Article model
export interface KnowledgeBaseArticle {
  id: string;
  title: string;
  content: string;
  authorId: string;
  authorName: string;
  categoryId?: string;
  tags: string[];
  status: 'draft' | 'published' | 'archived' | 'deleted';
  isFeatured: boolean;
  viewsCount: number;
  upvotesCount: number;
  downvotesCount: number;
  isPinned: boolean;
  version: number;
  lastEditorId?: string;
  lastEditorName?: string;
  searchVector?: string; // For semantic search
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date;
}

// FAQ model
export interface FAQ {
  id: string;
  question: string;
  answer: string;
  categoryId?: string;
  tags: string[];
  priority: number; // For ordering
  isFeatured: boolean;
  viewsCount: number;
  upvotesCount: number;
  downvotesCount: number;
  isResolved: boolean;
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date;
}

// Question Search Result model
export interface QuestionSearchResult {
  id: string;
  title: string;
  content: string;
  authorName: string;
  tags: string[];
  isAnswered: boolean;
  upvotesCount: number;
  answersCount: number;
  similarityScore: number; // For semantic search
  createdAt: Date;
}

// Knowledge Base Search Result model
export interface KnowledgeBaseSearchResult {
  id: string;
  title: string;
  content: string;
  authorName: string;
  tags: string[];
  similarityScore: number; // For semantic search
  createdAt: Date;
}