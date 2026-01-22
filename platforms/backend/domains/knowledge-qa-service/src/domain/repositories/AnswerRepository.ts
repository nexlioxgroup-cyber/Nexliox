import { Answer, CreateAnswerInput, UpdateAnswerInput, VoteInput } from '@domain/models/Answer';

export interface AnswerRepository {
  create(input: CreateAnswerInput): Promise<Answer>;
  findById(id: string): Promise<Answer | null>;
  findByQuestionId(questionId: string): Promise<Answer[]>;
  findByAuthorId(authorId: string): Promise<Answer[]>;
  update(input: UpdateAnswerInput): Promise<Answer>;
  delete(id: string): Promise<boolean>;
  vote(input: VoteInput): Promise<number>; // Returns new score
  getScore(answerId: string): Promise<number>;
}