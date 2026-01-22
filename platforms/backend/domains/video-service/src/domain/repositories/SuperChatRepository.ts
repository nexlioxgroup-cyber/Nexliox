import { SuperChat } from '../models/SuperChat';

export interface SuperChatRepository {
  create(superChat: Omit<SuperChat, 'id' | 'createdAt' | 'updatedAt'>): Promise<SuperChat>;
  findById(id: string): Promise<SuperChat | null>;
  findByVideoId(videoId: string, limit: number, offset: number): Promise<SuperChat[]>;
  findByUserId(userId: string, limit: number, offset: number): Promise<SuperChat[]>;
  update(id: string, updates: Partial<Omit<SuperChat, 'id' | 'createdAt' | 'updatedAt'>>): Promise<SuperChat>;
  delete(id: string): Promise<void>;
  getTotalAmountForVideo(videoId: string): Promise<number>;
}