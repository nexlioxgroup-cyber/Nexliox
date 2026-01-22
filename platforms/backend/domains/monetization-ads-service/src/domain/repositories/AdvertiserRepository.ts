import { Advertiser, AdvertiserTier } from '../models/Advertiser';

export interface AdvertiserRepository {
  create(advertiser: Omit<Advertiser, 'id' | 'createdAt' | 'updatedAt'>): Promise<Advertiser>;
  findById(id: string): Promise<Advertiser | null>;
  findByEmail(email: string): Promise<Advertiser | null>;
  findByTier(tier: AdvertiserTier): Promise<Advertiser[]>;
  update(id: string, updates: Partial<Advertiser>): Promise<Advertiser>;
  delete(id: string): Promise<void>;
}