export enum AdvertiserTier {
  STANDARD = 'standard',
  PREMIUM = 'premium',
  VIP = 'vip'
}

export interface Advertiser {
  id: string;
  name: string;
  email: string;
  tier: AdvertiserTier;
  billingAddress: string;
  contactPhone: string;
  kycStatus: string;
  createdAt: Date;
  updatedAt: Date;
}