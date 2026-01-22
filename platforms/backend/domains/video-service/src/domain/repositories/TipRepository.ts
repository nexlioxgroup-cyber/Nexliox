import { Tip } from '../models/SuperChat';

export interface TipRepository {
  create(tip: Omit<Tip, 'id' | 'createdAt' | 'updatedAt'>): Promise<Tip>;
  findById(id: string): Promise<Tip | null>;
  findByVideoId(videoId: string, limit: number, offset: number): Promise<Tip[]>;
  findByFromUserId(fromUserId: string, limit: number, offset: number): Promise<Tip[]>;
  findByToUserId(toUserId: string, limit: number, offset: number): Promise<Tip[]>;
  update(id: string, updates: Partial<Omit<Tip, 'id' | 'createdAt' | 'updatedAt'>>): Promise<Tip>;
  delete(id: string): Promise<void>;
  getTotalAmountReceivedByUser(userId: string): Promise<number>;
  getTotalAmountSentByUser(userId: string): Promise<number>;
}