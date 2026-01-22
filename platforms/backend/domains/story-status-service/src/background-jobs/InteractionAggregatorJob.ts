import { StoryInteractionRepository } from '../domain/repositories';
import logger from '../infrastructure/observability/logging';

export class InteractionAggregatorJob {
  private readonly storyInteractionRepository: StoryInteractionRepository;
  private aggregateInterval: NodeJS.Timeout | null = null;

  constructor(storyInteractionRepository: StoryInteractionRepository) {
    this.storyInteractionRepository = storyInteractionRepository;
  }

  /**
   * Start aggregating story interactions
   * @param intervalMs Aggregation interval in milliseconds (default: 60000ms = 1 minute)
   */
  start(intervalMs: number = 60000): void {
    if (this.aggregateInterval) {
      logger.warn('Interaction Aggregator Job is already running');
      return;
    }

    logger.info(`Starting Interaction Aggregator Job with interval ${intervalMs}ms`);
    
    this.aggregateInterval = setInterval(async () => {
      try {
        await this.aggregateInteractions();
      } catch (error) {
        logger.error('Error aggregating interactions', error);
      }
    }, intervalMs);
  }

  /**
   * Stop aggregating interactions
   */
  stop(): void {
    if (this.aggregateInterval) {
      clearInterval(this.aggregateInterval);
      this.aggregateInterval = null;
      logger.info('Interaction Aggregator Job stopped');
    }
  }

  /**
   * Aggregate story interactions (polls, stickers, etc.)
   */
  private async aggregateInteractions(): Promise<void> {
    logger.debug('Aggregating story interactions');
    
    try {
      // Calculate the time window for aggregation (last 1 hour)
      const since = new Date(Date.now() - 60 * 60 * 1000);
      
      // Aggregate interactions
      const aggregatedData = await this.storyInteractionRepository.aggregateInteractions(since);
      
      // Log the aggregated data
      logger.info(`Aggregated ${aggregatedData.length} stories with interactions`);
      
      // In a real implementation, you would:
      // 1. Update analytics or counters
      // 2. Update metrics
      // 3. Store aggregated data for reporting
      
      logger.debug('Interaction aggregation completed');
    } catch (error) {
      logger.error('Error during interaction aggregation', error);
      throw error;
    }
  }
}