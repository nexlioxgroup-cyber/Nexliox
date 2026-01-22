import { Advertiser, AdvertiserTier } from '../../domain/models/Advertiser';
import { AdvertiserRepository } from '../../domain/repositories/AdvertiserRepository';
import { AdvertiserService } from './AdvertiserService';

export class AdvertiserServiceImpl implements AdvertiserService {
  constructor(private advertiserRepository: AdvertiserRepository) {}

  async createAdvertiser(
    name: string,
    email: string,
    tier: AdvertiserTier,
    billingAddress: string,
    contactPhone: string,
    kycStatus: string
  ): Promise<Advertiser> {
    const advertiserData = {
      name,
      email,
      tier,
      billingAddress,
      contactPhone,
      kycStatus
    };

    return this.advertiserRepository.create(advertiserData);
  }

  async getAdvertiserById(id: string): Promise<Advertiser | null> {
    return this.advertiserRepository.findById(id);
  }

  async getAdvertiserByEmail(email: string): Promise<Advertiser | null> {
    return this.advertiserRepository.findByEmail(email);
  }

  async updateAdvertiser(id: string, updates: Partial<Advertiser>): Promise<Advertiser> {
    return this.advertiserRepository.update(id, updates);
  }

  async deleteAdvertiser(id: string): Promise<void> {
    return this.advertiserRepository.delete(id);
  }

  async upgradeAdvertiserTier(id: string, tier: AdvertiserTier): Promise<Advertiser> {
    return this.advertiserRepository.update(id, { tier });
  }
}