import { Topic, CreateTopicInput, UpdateTopicInput } from '@domain/models/Topic';
import { TopicRepository } from '@domain/repositories/TopicRepository';

export class TopicService {
  constructor(private topicRepository: TopicRepository) {}

  async createTopic(input: CreateTopicInput): Promise<Topic> {
    // Validate input
    if (!input.name || input.name.trim().length === 0) {
      throw new Error('Topic name is required');
    }

    // Check if topic with same name already exists
    const existingTopic = await this.topicRepository.findByName(input.name);
    if (existingTopic) {
      throw new Error(`Topic with name ${input.name} already exists`);
    }

    // Create the topic
    return await this.topicRepository.create(input);
  }

  async getTopicById(id: string): Promise<Topic | null> {
    return await this.topicRepository.findById(id);
  }

  async getTopicByName(name: string): Promise<Topic | null> {
    return await this.topicRepository.findByName(name);
  }

  async getAllTopics(limit: number = 50, offset: number = 0): Promise<Topic[]> {
    return await this.topicRepository.findAll(limit, offset);
  }

  async updateTopic(input: UpdateTopicInput): Promise<Topic> {
    const existingTopic = await this.topicRepository.findById(input.id);
    if (!existingTopic) {
      throw new Error(`Topic with id ${input.id} not found`);
    }

    return await this.topicRepository.update(input);
  }

  async deleteTopic(id: string): Promise<boolean> {
    const existingTopic = await this.topicRepository.findById(id);
    if (!existingTopic) {
      throw new Error(`Topic with id ${id} not found`);
    }

    return await this.topicRepository.delete(id);
  }

  async followTopic(topicId: string, userId: string): Promise<number> {
    // In a real implementation, we would check if the user is already following
    // the topic and handle that case appropriately
    
    // For now, we'll just increment the followers count
    return await this.topicRepository.incrementFollowers(topicId);
  }

  async unfollowTopic(topicId: string, userId: string): Promise<number> {
    // In a real implementation, we would check if the user is actually following
    // the topic and handle that case appropriately
    
    // For now, we'll just decrement the followers count
    return await this.topicRepository.decrementFollowers(topicId);
  }
}