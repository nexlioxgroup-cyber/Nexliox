import { TrendingService } from '@application/services/TrendingService';
import { TrendingTopic } from '@domain/models/TrendingTopic';

export interface JobTrendingResult {
  text: string;
  type: string;
  score: number;
}

/**
 * Background job for calculating trending topics based on engagement signals
 */
export class TrendingWorker {
  private trendingService: TrendingService;

  constructor() {
    this.trendingService = new TrendingService();
  }

  /**
   * Calculate trending topics for all scopes
   */
  async calculateTrendingTopics(): Promise<void> {
    try {
      console.log('Starting trending topics calculation');
      
      // Calculate global trending topics
      await this.calculateGlobalTrending();
      
      // Calculate regional trending topics (example regions)
      const regions = ['us', 'eu', 'apac'];
      for (const region of regions) {
        await this.calculateRegionalTrending(region);
      }
      
      console.log('Trending topics calculation completed successfully');
    } catch (error) {
      console.error('Trending topics calculation failed:', error);
      throw error;
    }
  }

  /**
   * Calculate global trending topics
   */
  async calculateGlobalTrending(): Promise<JobTrendingResult[]> {
    try {
      console.log('Calculating global trending topics');
      const topics = await this.trendingService.getTrendingTopics({
        scope: 'global',
        limit: 100
      });
      console.log(`Found ${topics.length} global trending topics`);
      return topics.map(t => ({
        text: t.text,
        type: t.type,
        score: t.score
      }));
    } catch (error) {
      console.error('Global trending calculation failed:', error);
      throw error;
    }
  }

  /**
   * Calculate regional trending topics
   * @param region Region to calculate trending topics for
   */
  async calculateRegionalTrending(region: string): Promise<JobTrendingResult[]> {
    try {
      console.log(`Calculating trending topics for region: ${region}`);
      const topics = await this.trendingService.getTrendingTopics({
        scope: 'region',
        region,
        limit: 50
      });
      console.log(`Found ${topics.length} trending topics for region: ${region}`);
      return topics.map(t => ({
        text: t.text,
        type: t.type,
        score: t.score
      }));
    } catch (error) {
      console.error(`Regional trending calculation failed for ${region}:`, error);
      throw error;
    }
  }

  /**
   * Update trending scores based on recent engagement
   * @param timeWindows Time windows to consider for engagement (in hours)
   */
  async updateTrendingScores(timeWindows: number[] = [1, 3, 6, 12, 24]): Promise<void> {
    try {
      console.log(`Updating trending scores for time windows: ${timeWindows.join(', ')} hours`);
      await this.trendingService.updateTrendingScores(timeWindows);
      console.log('Trending scores updated successfully');
    } catch (error) {
      console.error('Trending score update failed:', error);
      throw error;
    }
  }
  
  /**
   * Perform comprehensive trending analysis with multiple time windows
   */
  async performComprehensiveTrendingAnalysis(): Promise<void> {
    try {
      console.log('Starting comprehensive trending analysis');
      
      // Update trending scores for different time windows
      const timeWindows = [1, 3, 6, 12, 24]; // Hours
      
      console.log(`Analyzing trending topics for time windows: ${timeWindows.join(', ')} hour windows`);
      await this.trendingService.updateTrendingScores(timeWindows);
      
      // Calculate trending topics for different scopes
      await this.calculateTrendingTopics();
      
      console.log('Comprehensive trending analysis completed successfully');
    } catch (error) {
      console.error('Comprehensive trending analysis failed:', error);
      throw error;
    }
  }
}