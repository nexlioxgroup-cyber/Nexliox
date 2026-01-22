import { Campaign, BillingType } from '../../domain/models/Campaign';
import { Impression } from '../../domain/models/Impression';
import { Click } from '../../domain/models/Click';
import { AdPlacement } from '../../domain/models/AdPlacement';

export interface BillingService {
  /**
   * Calculate revenue for an impression based on campaign billing type
   * @param campaign The campaign
   * @param impression The impression data
   * @param adPlacement The ad placement for this impression
   * @returns Revenue amount
   */
  calculateImpressionRevenue(campaign: Campaign, impression: Impression, adPlacement: AdPlacement): number;

  /**
   * Calculate revenue for a click based on campaign billing type
   * @param campaign The campaign
   * @param click The click data
   * @returns Revenue amount
   */
  calculateClickRevenue(campaign: Campaign, click: Click): number;

  /**
   * Calculate revenue for a conversion based on campaign billing type
   * @param campaign The campaign
   * @param conversionData Conversion data
   * @returns Revenue amount
   */
  calculateConversionRevenue(campaign: Campaign, conversionData: any): number;

  /**
   * Calculate total revenue for auction results
   * @param campaign The campaign
   * @param impressions Number of impressions
   * @param clicks Number of clicks
   * @param conversions Number of conversions
   * @returns Total revenue amount
   */
  calculateTotalRevenue(campaign: Campaign, impressions: number, clicks: number, conversions: number): number;

  /**
   * Deduplicate impressions to avoid double billing
   * @param impressions Array of impressions
   * @returns Deduplicated impressions
   */
  deduplicateImpressions(impressions: Impression[]): Impression[];

  /**
   * Deduplicate clicks to avoid double billing
   * @param clicks Array of clicks
   * @returns Deduplicated clicks
   */
  deduplicateClicks(clicks: Click[]): Click[];

  /**
   * Apply viewability-based billing logic
   * @param impressions Array of impressions
   * @param adPlacements Map of ad placement IDs to ad placements
   * @returns Billable impressions
   */
  applyViewabilityFilter(impressions: Impression[], adPlacements: Map<string, AdPlacement>): Promise<Impression[]>;

  /**
   * Update campaign budget spent
   * @param campaign The campaign
   * @param amount Amount to add to budget spent
   */
  updateCampaignBudget(campaign: Campaign, amount: number): Promise<void>;
}