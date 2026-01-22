export interface Question {
  id: string;
  title: string;
  body: string;
  topics: string[];
  status: 'draft' | 'published' | 'archived';
  authorId: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateQuestionInput {
  title: string;
  body: string;
  topics: string[];
  authorId: string;
}

export interface UpdateQuestionInput {
  id: string;
  title?: string;
  body?: string;
  topics?: string[];
  status?: 'draft' | 'published' | 'archived';
}