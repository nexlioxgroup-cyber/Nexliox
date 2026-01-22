import { Question, CreateQuestionInput, UpdateQuestionInput } from '@domain/models/Question';

export interface QuestionRepository {
  create(input: CreateQuestionInput): Promise<Question>;
  findById(id: string): Promise<Question | null>;
  findByAuthorId(authorId: string): Promise<Question[]>;
  findByTopicId(topicId: string): Promise<Question[]>;
  update(input: UpdateQuestionInput): Promise<Question>;
  delete(id: string): Promise<boolean>;
  search(query: string, limit: number, offset: number): Promise<Question[]>;
}