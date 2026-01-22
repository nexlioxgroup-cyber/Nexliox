import { Appeal, AppealStatus, AppealType } from '../models/Appeal';

export interface AppealRepository {
  create(appealData: Omit<Appeal, 'id' | 'createdAt' | 'updatedAt'>): Promise<Appeal>;
  findById(id: string): Promise<Appeal | null>;
  findByUserId(userId: string): Promise<Appeal[]>;
  findByStatus(status: AppealStatus): Promise<Appeal[]>;
  findByType(appealType: AppealType): Promise<Appeal[]>;
  findByOriginalActionId(originalActionId: string): Promise<Appeal[]>;
  update(id: string, updates: Partial<Appeal>): Promise<Appeal>;
  delete(id: string): Promise<void>;
  findAll(): Promise<Appeal[]>;
  findByDateRange(startDate: Date, endDate: Date): Promise<Appeal[]>;
}