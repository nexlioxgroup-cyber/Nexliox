export class AIGatewayClient {
  private readonly baseUrl: string;
  private readonly apiKey: string;

  constructor(baseUrl: string, apiKey: string) {
    this.baseUrl = baseUrl;
    this.apiKey = apiKey;
  }

  /**
   * Moderate content using the AI Gateway
   * @param content The content to moderate
   * @returns Moderation result with score, labels, and confidence
   */
  async moderateContent(content: string): Promise<{ score: number; labels: string[]; confidence: number }> {
    try {
      const response = await fetch(`${this.baseUrl}/ai/moderate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`
        },
        body: JSON.stringify({ content })
      });

      if (!response.ok) {
        throw new Error(`AI Gateway request failed with status ${response.status}`);
      }

      return await response.json() as { score: number; labels: string[]; confidence: number };
    } catch (error) {
      console.error('Error moderating content', error);
      throw error;
    }
  }

  /**
   * Score user behavior for fraud detection using the AI Gateway
   * @param userData User behavior data to score
   * @returns Fraud risk score
   */
  async scoreFraudRisk(userData: any): Promise<number> {
    try {
      const response = await fetch(`${this.baseUrl}/ai/fraud/score`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`
        },
        body: JSON.stringify({ userData })
      });

      if (!response.ok) {
        throw new Error(`AI Gateway fraud detection request failed with status ${response.status}`);
      }

      const result = await response.json() as { score: number };
      return result.score;
    } catch (error) {
      console.error('Error scoring fraud risk', error);
      throw error;
    }
  }

  /**
   * Detect invalid traffic patterns using the AI Gateway
   * @param trafficData Traffic data to analyze
   * @returns Invalid traffic detection result
   */
  async detectInvalidTraffic(trafficData: any): Promise<{ isInvalid: boolean; confidence: number; patterns: string[] }> {
    try {
      const response = await fetch(`${this.baseUrl}/ai/fraud/traffic`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.apiKey}`
        },
        body: JSON.stringify({ trafficData })
      });

      if (!response.ok) {
        throw new Error(`AI Gateway invalid traffic detection request failed with status ${response.status}`);
      }

      return await response.json() as { isInvalid: boolean; confidence: number; patterns: string[] };
    } catch (error) {
      console.error('Error detecting invalid traffic', error);
      throw error;
    }
  }
}