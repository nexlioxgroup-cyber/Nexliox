import { Topic, CreateTopicInput, UpdateTopicInput } from '@domain/models/Topic';

export interface TopicRepository {
  create(input: CreateTopicInput): Promise<Topic>;
  findById(id: string): Promise<Topic | null>;
  findByName(name: string): Promise<Topic | null>;
  findAll(limit: number, offset: number): Promise<Topic[]>;
  update(input: UpdateTopicInput): Promise<Topic>;
  delete(id: string): Promise<boolean>;
  incrementFollowers(topicId: string): Promise<number>;
  decrementFollowers(topicId: string): Promise<number>;
}