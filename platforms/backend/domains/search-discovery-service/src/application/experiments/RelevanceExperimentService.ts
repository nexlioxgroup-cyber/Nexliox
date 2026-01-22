import { ExperimentService } from '@infrastructure/experimentation/ExperimentService';
import { Experiment, ExperimentVariant } from '@infrastructure/experimentation/Experiment';
import { Pool } from 'pg';

export interface RelevanceConfig {
  // Lexical search weight (0-1)
  lexicalWeight: number;
  // Semantic search weight (0-1)
  semanticWeight: number;
  // Popularity boost factor
  popularityBoost: number;
  // Freshness decay factor
  freshnessDecay: number;
  // Personalization weight
  personalizationWeight: number;
}

export class RelevanceExperimentService {
  private experimentService: ExperimentService;
  private static readonly RELEVANCE_EXPERIMENT_ID = 'relevance-ranking-v1';

  constructor(pool: Pool) {
    this.experimentService = new ExperimentService(pool);
  }

  /**
   * Get the relevance configuration for a user
   * @param userId User ID
   * @returns Relevance configuration
   */
  async getRelevanceConfig(userId: string): Promise<RelevanceConfig> {
    try {
      // Assign user to experiment variant
      const variantId = await this.experimentService.assignUserToExperiment(
        userId,
        RelevanceExperimentService.RELEVANCE_EXPERIMENT_ID
      );

      // Get the experiment to retrieve variant config
      const experiment = await this.experimentService.getExperiment(
        RelevanceExperimentService.RELEVANCE_EXPERIMENT_ID
      );

      if (!experiment) {
        // Return default configuration if experiment not found
        return this.getDefaultConfig();
      }

      // Find the assigned variant
      const variant = experiment.variants.find(v => v.id === variantId);
      if (!variant || !variant.config) {
        // Return default configuration if variant not found or has no config
        return this.getDefaultConfig();
      }

      // Return the variant configuration
      return {
        lexicalWeight: variant.config.lexicalWeight || 0.7,
        semanticWeight: variant.config.semanticWeight || 0.3,
        popularityBoost: variant.config.popularityBoost || 1.2,
        freshnessDecay: variant.config.freshnessDecay || 0.1,
        personalizationWeight: variant.config.personalizationWeight || 0.5,
      };
    } catch (error) {
      console.warn('Failed to get relevance config, using default:', error);
      return this.getDefaultConfig();
    }
  }

  /**
   * Record a relevance experiment result
   * @param userId User ID
   * @param metricName Metric name (e.g., 'click_through_rate', 'dwell_time', 'conversion')
   * @param value Metric value
   */
  async recordResult(userId: string, metricName: string, value: number): Promise<void> {
    try {
      // Get user's assigned variant
      const variantId = await this.experimentService.getUserVariant(
        userId,
        RelevanceExperimentService.RELEVANCE_EXPERIMENT_ID
      );

      if (!variantId) {
        // User not assigned to experiment, nothing to record
        return;
      }

      // Record the result
      await this.experimentService.recordResult({
        experimentId: RelevanceExperimentService.RELEVANCE_EXPERIMENT_ID,
        variantId,
        metricName,
        value,
        timestamp: new Date(),
      });
    } catch (error) {
      console.warn('Failed to record relevance experiment result:', error);
    }
  }

  /**
   * Get default relevance configuration
   * @returns Default relevance configuration
   */
  private getDefaultConfig(): RelevanceConfig {
    return {
      lexicalWeight: 0.7,
      semanticWeight: 0.3,
      popularityBoost: 1.2,
      freshnessDecay: 0.1,
      personalizationWeight: 0.5,
    };
  }

  /**
   * Create the relevance experiment with variants
   * This would typically be called during service initialization
   */
  async initializeExperiment(): Promise<void> {
    try {
      // Check if experiment already exists
      const existingExperiment = await this.experimentService.getExperiment(
        RelevanceExperimentService.RELEVANCE_EXPERIMENT_ID
      );
      
      if (existingExperiment) {
        console.log('Relevance experiment already exists');
        return;
      }
      
      // Create experiment variants
      const variants: ExperimentVariant[] = [
        {
          id: 'control',
          name: 'Control Group',
          weight: 0.34, // 34% of traffic
          config: {
            lexicalWeight: 0.7,
            semanticWeight: 0.3,
            popularityBoost: 1.2,
            freshnessDecay: 0.1,
            personalizationWeight: 0.5,
          }
        },
        {
          id: 'variant_a',
          name: 'High Semantic Weight',
          weight: 0.33, // 33% of traffic
          config: {
            lexicalWeight: 0.5,
            semanticWeight: 0.5,
            popularityBoost: 1.2,
            freshnessDecay: 0.1,
            personalizationWeight: 0.5,
          }
        },
        {
          id: 'variant_b',
          name: 'High Popularity Boost',
          weight: 0.33, // 33% of traffic
          config: {
            lexicalWeight: 0.7,
            semanticWeight: 0.3,
            popularityBoost: 1.5,
            freshnessDecay: 0.1,
            personalizationWeight: 0.5,
          }
        }
      ];
      
      // Create the experiment
      const experiment: Omit<Experiment, 'id'> = {
        name: 'Relevance Ranking Experiment',
        description: 'Test different relevance ranking algorithms',
        enabled: true,
        variants,
        startDate: new Date(),
        endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
      };
      
      // In a real implementation, this would save the experiment to the database
      // For now, we'll just log that it would be created
      console.log('Relevance experiment initialized with variants:', variants);
    } catch (error) {
      console.error('Failed to initialize relevance experiment:', error);
    }
  }
}