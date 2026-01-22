import { Campaign, PacingStrategy } from '../../domain/models/Campaign';

export interface BudgetPacingService {
  /**
   * Calculate the target spend rate for a campaign based on its pacing strategy
   * @param campaign The campaign to calculate pacing for
   * @returns The target spend rate per hour
   */
  calculateTargetSpendRate(campaign: Campaign): number;

  /**
   * Calculate the maximum bid amount for a campaign based on remaining budget and pacing
   * @param campaign The campaign to calculate bid cap for
   * @returns The maximum bid amount
   */
  calculateBidCap(campaign: Campaign): number;

  /**
   * Check if a campaign should be paused based on budget pacing
   * @param campaign The campaign to check
   * @returns True if campaign should be paused, false otherwise
   */
  shouldPauseCampaign(campaign: Campaign): boolean;

  /**
   * Get the remaining budget for a campaign
   * @param campaign The campaign to check
   * @returns The remaining budget
   */
  getRemainingBudget(campaign: Campaign): number;

  /**
   * Get the remaining time for a campaign in hours
   * @param campaign The campaign to check
   * @returns The remaining time in hours
   */
  getRemainingTimeInHours(campaign: Campaign): number;
}