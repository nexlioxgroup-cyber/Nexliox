import { Creative, CreativeStatus, CreativeType } from '../models/Creative';

export interface CreativeRepository {
  create(creative: Omit<Creative, 'id' | 'createdAt' | 'updatedAt'>): Promise<Creative>;
  findById(id: string): Promise<Creative | null>;
  findByCampaignId(campaignId: string): Promise<Creative[]>;
  findByStatus(status: CreativeStatus): Promise<Creative[]>;
  findByType(type: CreativeType): Promise<Creative[]>;
  update(id: string, updates: Partial<Creative>): Promise<Creative>;
  delete(id: string): Promise<void>;
}