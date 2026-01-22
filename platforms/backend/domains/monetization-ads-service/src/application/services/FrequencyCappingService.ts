export interface FrequencyCappingService {
  /**
   * Check if a user has reached the frequency cap for a campaign
   * @param userId The user ID
   * @param campaignId The campaign ID
   * @param frequencyCap The maximum number of impressions allowed
   * @param frequencyCapPeriod The time period for the frequency cap
   * @returns True if the user has reached the frequency cap, false otherwise
   */
  isFrequencyCapReached(
    userId: string,
    campaignId: string,
    frequencyCap?: number,
    frequencyCapPeriod?: string
  ): Promise<boolean>;

  /**
   * Record an impression for frequency capping purposes
   * @param userId The user ID
   * @param campaignId The campaign ID
   */
  recordImpression(userId: string, campaignId: string): Promise<void>;
}