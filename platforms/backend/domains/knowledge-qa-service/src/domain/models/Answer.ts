export interface Answer {
  id: string;
  questionId: string;
  authorId: string;
  body: string;
  score: number;
  isAccepted: boolean;
  version: number;
  parentAnswerId?: string;
  contentFormat: 'standard' | 'story' | 'interactive' | string;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateAnswerInput {
  questionId: string;
  authorId: string;
  body: string;
  version?: number;
  parentAnswerId?: string;
  contentFormat?: 'standard' | 'story' | 'interactive' | string;
}

export interface UpdateAnswerInput {
  id: string;
  body?: string;
  isAccepted?: boolean;
  version?: number;
  parentAnswerId?: string;
  contentFormat?: 'standard' | 'story' | 'interactive' | string;
}

export interface VoteInput {
  answerId: string;
  userId: string;
  value: 1 | -1; // 1 for upvote, -1 for downvote
}