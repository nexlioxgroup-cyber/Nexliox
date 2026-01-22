export enum CampaignStatus {
  DRAFT = 'draft',
  ACTIVE = 'active',
  PAUSED = 'paused',
  COMPLETED = 'completed',
  ARCHIVED = 'archived'
}

export enum CampaignType {
  DISPLAY = 'display',
  VIDEO = 'video',
  NATIVE = 'native'
}

export enum BillingType {
  CPM = 'cpm',
  CPC = 'cpc',
  CPA = 'cpa',
  FLAT_FEE = 'flat_fee'
}

export enum PacingStrategy {
  EVENLY = 'evenly', // Spend budget evenly throughout the campaign
  FRONTLOADED = 'frontloaded', // Spend more budget at the beginning
  CUSTOM = 'custom' // Custom pacing curve
}

export interface Campaign {
  id: string;
  advertiserId: string;
  name: string;
  type: CampaignType;
  status: CampaignStatus;
  budget: number;
  budgetSpent: number;
  billingType: BillingType;
  bidAmount: number;
  startDate: Date;
  endDate: Date;
  targeting: any; // JSON object with targeting criteria
  creatives: string[]; // Array of creative IDs
  pacingStrategy: PacingStrategy; // How the budget should be paced
  frequencyCap?: number; // Maximum impressions per user per time period
  frequencyCapPeriod?: 'hour' | 'day' | 'week' | 'month'; // Time period for frequency cap
  createdAt: Date;
  updatedAt: Date;
}