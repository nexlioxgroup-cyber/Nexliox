export interface Reputation {
  userId: string;
  score: number;
  metrics: {
    questionsAsked: number;
    answersGiven: number;
    answersAccepted: number;
    upvotesReceived: number;
    downvotesReceived: number;
    bestAnswers: number;
  };
  createdAt: Date;
  updatedAt: Date;
}

export interface UpdateReputationInput {
  userId: string;
  scoreDelta: number;
  metric: keyof Reputation['metrics'];
  delta: number;
}