export interface FraudDetectionService {
  /**
   * Check if an impression is fraudulent
   * @param impressionData Data about the impression to check
   * @returns True if fraudulent, false otherwise
   */
  isFraudulentImpression(impressionData: any): Promise<boolean>;

  /**
   * Check if a click is fraudulent
   * @param clickData Data about the click to check
   * @returns True if fraudulent, false otherwise
   */
  isFraudulentClick(clickData: any): Promise<boolean>;

  /**
   * Check if a bid is fraudulent
   * @param bidData Data about the bid to check
   * @returns True if fraudulent, false otherwise
   */
  isFraudulentBid(bidData: any): Promise<boolean>;

  /**
   * Get fraud score for impression data
   * @param impressionData Data about the impression to score
   * @returns Fraud score between 0 and 1
   */
  getImpressionFraudScore(impressionData: any): Promise<number>;

  /**
   * Get fraud score for click data
   * @param clickData Data about the click to score
   * @returns Fraud score between 0 and 1
   */
  getClickFraudScore(clickData: any): Promise<number>;

  /**
   * Get fraud score for bid data
   * @param bidData Data about the bid to score
   * @returns Fraud score between 0 and 1
   */
  getBidFraudScore(bidData: any): Promise<number>;

  /**
   * Report fraudulent activity
   * @param fraudData Data about the fraudulent activity
   */
  reportFraud(fraudData: any): Promise<void>;
}