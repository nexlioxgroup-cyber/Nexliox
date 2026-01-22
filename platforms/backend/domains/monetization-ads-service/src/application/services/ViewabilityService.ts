import { Impression } from '../../domain/models/Impression';
import { AdPlacement } from '../../domain/models/AdPlacement';

export interface ViewabilityService {
  /**
   * Calculate viewability score for an impression
   * @param impressionData Data about the impression
   * @param adPlacement The ad placement for this impression
   * @returns Viewability score between 0 and 1
   */
  calculateViewabilityScore(impressionData: Impression, adPlacement: AdPlacement): number;

  /**
   * Check if an impression is viewable based on viewability score
   * @param impressionData Data about the impression
   * @param adPlacement The ad placement for this impression
   * @returns True if viewable, false otherwise
   */
  isViewable(impressionData: Impression, adPlacement: AdPlacement): boolean;

  /**
   * Get time in view for an impression
   * @param impressionData Data about the impression
   * @returns Time in view in seconds
   */
  getTimeInView(impressionData: Impression): number;

  /**
   * Validate viewability requirements for billing
   * @param impressionData Data about the impression
   * @param adPlacement The ad placement for this impression
   * @returns True if meets viewability requirements for billing, false otherwise
   */
  isValidForBilling(impressionData: Impression, adPlacement: AdPlacement): boolean;
}