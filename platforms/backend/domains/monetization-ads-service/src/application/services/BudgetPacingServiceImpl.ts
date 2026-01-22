import { Campaign, PacingStrategy } from '../../domain/models/Campaign';
import { BudgetPacingService } from './BudgetPacingService';

export class BudgetPacingServiceImpl implements BudgetPacingService {
  private readonly HOURS_IN_DAY = 24;
  private readonly MIN_BID_AMOUNT = 0.01; // Minimum bid amount to prevent campaigns from being completely blocked

  /**
   * Calculate the target spend rate for a campaign based on its pacing strategy
   * Formula from specification: target_spend_rate = remaining_budget / hours_remaining
   * @param campaign The campaign to calculate pacing for
   * @returns The target spend rate per hour
   */
  calculateTargetSpendRate(campaign: Campaign): number {
    const remainingBudget = this.getRemainingBudget(campaign);
    const remainingHours = this.getRemainingTimeInHours(campaign);

    // If no time remaining, spend all remaining budget immediately
    if (remainingHours <= 0) {
      return remainingBudget;
    }

    // Calculate base target spend rate
    let targetSpendRate = remainingBudget / remainingHours;

    // Apply pacing strategy modifiers
    switch (campaign.pacingStrategy) {
      case PacingStrategy.EVENLY:
        // Even pacing - no modification needed
        break;
      case PacingStrategy.FRONTLOADED:
        // Frontloaded pacing - spend 20% more per hour
        targetSpendRate *= 1.2;
        break;
      case PacingStrategy.CUSTOM:
        // Custom pacing - could be implemented with a more complex algorithm
        // For now, we'll use even pacing as default
        break;
    }

    // Ensure we don't exceed the remaining budget
    return Math.min(targetSpendRate, remainingBudget);
  }

  /**
   * Calculate the maximum bid amount for a campaign based on remaining budget and pacing
   * @param campaign The campaign to calculate bid cap for
   * @returns The maximum bid amount
   */
  calculateBidCap(campaign: Campaign): number {
    const remainingBudget = this.getRemainingBudget(campaign);
    
    // If no budget remaining, return minimum bid
    if (remainingBudget <= 0) {
      return this.MIN_BID_AMOUNT;
    }

    const targetSpendRate = this.calculateTargetSpendRate(campaign);
    
    // For CPM campaigns, the bid cap should be based on the target spend rate
    // For CPC/CPA campaigns, we need to consider the expected conversion rate
    switch (campaign.billingType) {
      case 'cpm':
        // For CPM, we can bid up to our target spend rate per 1000 impressions
        // This is a simplified calculation - in practice, this would be more complex
        return Math.min(targetSpendRate, campaign.bidAmount);
      case 'cpc':
        // For CPC, we need to consider how many clicks we expect per hour
        // This is a simplified calculation - in practice, this would use historical data
        return Math.min(targetSpendRate, campaign.bidAmount);
      case 'cpa':
        // For CPA, we need to consider how many conversions we expect per hour
        // This is a simplified calculation - in practice, this would use historical data
        return Math.min(targetSpendRate, campaign.bidAmount);
      case 'flat_fee':
        // For flat fee, the bid amount is fixed
        return campaign.bidAmount;
      default:
        // Default to the campaign's bid amount
        return Math.min(remainingBudget, campaign.bidAmount);
    }
  }

  /**
   * Check if a campaign should be paused based on budget pacing
   * @param campaign The campaign to check
   * @returns True if campaign should be paused, false otherwise
   */
  shouldPauseCampaign(campaign: Campaign): boolean {
    // Pause if no budget remaining
    if (this.getRemainingBudget(campaign) <= 0) {
      return true;
    }

    // Pause if campaign has ended
    if (campaign.endDate < new Date()) {
      return true;
    }

    // Pause if campaign has not started yet
    if (campaign.startDate > new Date()) {
      return true;
    }

    // Don't pause otherwise
    return false;
  }

  /**
   * Get the remaining budget for a campaign
   * @param campaign The campaign to check
   * @returns The remaining budget
   */
  getRemainingBudget(campaign: Campaign): number {
    return Math.max(0, campaign.budget - campaign.budgetSpent);
  }

  /**
   * Get the remaining time for a campaign in hours
   * @param campaign The campaign to check
   * @returns The remaining time in hours
   */
  getRemainingTimeInHours(campaign: Campaign): number {
    const now = new Date();
    
    // If campaign has ended, no time remaining
    if (campaign.endDate < now) {
      return 0;
    }
    
    // If campaign hasn't started yet, time from start to end
    if (campaign.startDate > now) {
      const timeDiff = campaign.startDate.getTime() - now.getTime();
      return Math.max(0, timeDiff / (1000 * 60 * 60)); // Convert milliseconds to hours
    }
    
    // If campaign is active, time from now to end
    const timeDiff = campaign.endDate.getTime() - now.getTime();
    return Math.max(0, timeDiff / (1000 * 60 * 60)); // Convert milliseconds to hours
  }
}