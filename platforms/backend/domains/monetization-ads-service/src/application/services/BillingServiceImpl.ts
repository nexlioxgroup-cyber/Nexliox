import { Campaign, BillingType } from '../../domain/models/Campaign';
import { Impression } from '../../domain/models/Impression';
import { Click } from '../../domain/models/Click';
import { BillingService } from './BillingService';
import { ViewabilityService } from './ViewabilityService';
import { CampaignRepository } from '../../domain/repositories/CampaignRepository';
import { AdPlacement } from '../../domain/models/AdPlacement';
import { AdPlacementRepository } from '../../domain/repositories/AdPlacementRepository';

export class BillingServiceImpl implements BillingService {
  constructor(
    private viewabilityService: ViewabilityService,
    private campaignRepository: CampaignRepository,
    private adPlacementRepository: AdPlacementRepository
  ) {}

  calculateImpressionRevenue(campaign: Campaign, impression: Impression, adPlacement: AdPlacement): number {
    // Only bill for viewable impressions
    if (!this.viewabilityService.isValidForBilling(impression, adPlacement)) {
      return 0;
    }

    switch (campaign.billingType) {
      case BillingType.CPM:
        // CPM = Cost Per Mille (per 1000 impressions)
        return (campaign.bidAmount / 1000) * 1;
      case BillingType.CPC:
        // CPC billing is handled on clicks, not impressions
        return 0;
      case BillingType.CPA:
        // CPA billing is handled on conversions, not impressions
        return 0;
      case BillingType.FLAT_FEE:
        // Flat fee billing is handled differently
        return 0;
      default:
        return 0;
    }
  }

  calculateClickRevenue(campaign: Campaign, click: Click): number {
    switch (campaign.billingType) {
      case BillingType.CPM:
        // CPM billing is handled on impressions, not clicks
        return 0;
      case BillingType.CPC:
        // CPC = Cost Per Click
        return campaign.bidAmount;
      case BillingType.CPA:
        // CPA billing is handled on conversions, not clicks
        return 0;
      case BillingType.FLAT_FEE:
        // Flat fee billing is handled differently
        return 0;
      default:
        return 0;
    }
  }

  calculateConversionRevenue(campaign: Campaign, conversionData: any): number {
    switch (campaign.billingType) {
      case BillingType.CPM:
        // CPM billing is handled on impressions, not conversions
        return 0;
      case BillingType.CPC:
        // CPC billing is handled on clicks, not conversions
        return 0;
      case BillingType.CPA:
        // CPA = Cost Per Action/Conversion
        return campaign.bidAmount;
      case BillingType.FLAT_FEE:
        // Flat fee billing is handled differently
        return 0;
      default:
        return 0;
    }
  }

  calculateTotalRevenue(campaign: Campaign, impressions: number, clicks: number, conversions: number): number {
    let totalRevenue = 0;

    switch (campaign.billingType) {
      case BillingType.CPM:
        // For CPM, we bill per 1000 impressions
        totalRevenue = (campaign.bidAmount / 1000) * impressions;
        break;
      case BillingType.CPC:
        // For CPC, we bill per click
        totalRevenue = campaign.bidAmount * clicks;
        break;
      case BillingType.CPA:
        // For CPA, we bill per conversion
        totalRevenue = campaign.bidAmount * conversions;
        break;
      case BillingType.FLAT_FEE:
        // For flat fee, we bill the fixed amount
        totalRevenue = campaign.bidAmount;
        break;
      default:
        totalRevenue = 0;
    }

    return totalRevenue;
  }

  deduplicateImpressions(impressions: Impression[]): Impression[] {
    // Deduplicate impressions based on user ID and timestamp
    const seen = new Set<string>();
    return impressions.filter(impression => {
      const key = `${impression.userId}-${impression.timestamp.getTime()}`;
      if (seen.has(key)) {
        return false;
      }
      seen.add(key);
      return true;
    });
  }

  deduplicateClicks(clicks: Click[]): Click[] {
    // Deduplicate clicks based on user ID and timestamp
    const seen = new Set<string>();
    return clicks.filter(click => {
      const key = `${click.userId}-${click.timestamp.getTime()}`;
      if (seen.has(key)) {
        return false;
      }
      seen.add(key);
      return true;
    });
  }

  async applyViewabilityFilter(impressions: Impression[], adPlacements: Map<string, AdPlacement>): Promise<Impression[]> {
    // Filter impressions based on viewability requirements
    const filteredImpressions = [];
    
    for (const impression of impressions) {
      const adPlacement = adPlacements.get(impression.adPlacementId);
      if (adPlacement && this.viewabilityService.isValidForBilling(impression, adPlacement)) {
        filteredImpressions.push(impression);
      }
    }
    
    return filteredImpressions;
  }

  async updateCampaignBudget(campaign: Campaign, amount: number): Promise<void> {
    // Update the campaign's budget spent
    const newBudgetSpent = campaign.budgetSpent + amount;
    await this.campaignRepository.update(campaign.id, { budgetSpent: newBudgetSpent });
  }
}