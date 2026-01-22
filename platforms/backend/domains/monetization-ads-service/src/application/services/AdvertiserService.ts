import { Advertiser, AdvertiserTier } from '../../domain/models/Advertiser';

export interface AdvertiserService {
  createAdvertiser(
    name: string,
    email: string,
    tier: AdvertiserTier,
    billingAddress: string,
    contactPhone: string,
    kycStatus: string
  ): Promise<Advertiser>;
  
  getAdvertiserById(id: string): Promise<Advertiser | null>;
  getAdvertiserByEmail(email: string): Promise<Advertiser | null>;
  updateAdvertiser(id: string, updates: Partial<Advertiser>): Promise<Advertiser>;
  deleteAdvertiser(id: string): Promise<void>;
  upgradeAdvertiserTier(id: string, tier: AdvertiserTier): Promise<Advertiser>;
}