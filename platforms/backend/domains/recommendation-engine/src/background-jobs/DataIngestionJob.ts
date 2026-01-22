import { Pool } from 'pg';
import { RedisClientType } from 'redis';
import { ClickHouseAnalyticsClient } from '../infrastructure/analytics/ClickHouseClient';

export class DataIngestionJob {
  constructor(
    private readonly db: Pool,
    private readonly redis: RedisClientType,
    private readonly clickhouse: ClickHouseAnalyticsClient
  ) {}

  async run(): Promise<void> {
    console.log('Running data ingestion job...');
    
    try {
      // 1. Fetch user interaction data from various sources
      const interactions = await this.fetchUserInteractions();
      
      // 2. Process and clean the data
      const cleanedInteractions = this.cleanInteractions(interactions);
      
      // 3. Update user preference profiles
      await this.updateUserPreferences(cleanedInteractions);
      
      // 4. Update content item engagement scores
      await this.updateContentEngagementScores(cleanedInteractions);
      
      // 5. Store processed data for model training
      await this.storeTrainingData(cleanedInteractions);
      
      console.log(`Data ingestion job completed. Processed ${cleanedInteractions.length} interactions`);
    } catch (error) {
      console.error('Data ingestion job failed:', error);
      throw error;
    }
  }

  private async fetchUserInteractions(): Promise<any[]> {
    // Fetch recent user interactions from ClickHouse
    try {
      const query = `
        SELECT user_id, content_item_id, interaction_type, timestamp
        FROM user_interactions
        WHERE timestamp > now() - INTERVAL 1 DAY
        ORDER BY timestamp DESC
      `;
      
      const result = await this.clickhouse.query(query);
      return result;
    } catch (error) {
      console.error('Failed to fetch user interactions from ClickHouse:', error);
      // Fallback to database if ClickHouse is not available
      const result = await this.db.query(`
        SELECT user_id, content_item_id, interaction_type, created_at as timestamp
        FROM user_interactions
        WHERE created_at > NOW() - INTERVAL '1 day'
        ORDER BY created_at DESC
      `);
      
      return result.rows;
    }
  }

  private cleanInteractions(interactions: any[]): any[] {
    // Remove duplicates and invalid entries
    const uniqueInteractions = Array.from(new Map(
      interactions.map(item => [item.user_id + item.content_item_id + item.timestamp, item])
    ).values());
    
    // Filter out invalid interactions
    return uniqueInteractions.filter(interaction => 
      interaction.user_id && 
      interaction.content_item_id && 
      interaction.interaction_type
    );
  }

  private async updateUserPreferences(interactions: any[]): Promise<void> {
    // Group interactions by user
    const userInteractionsMap = interactions.reduce((acc, interaction) => {
      if (!acc[interaction.user_id]) {
        acc[interaction.user_id] = [];
      }
      acc[interaction.user_id].push(interaction);
      return acc;
    }, {} as Record<string, any[]>);
    
    // Update user preferences for each user
    for (const [userId, userInteractionsList] of Object.entries(userInteractionsMap)) {
      // Calculate preference weights based on interactions
      const preferenceWeights = await this.calculatePreferenceWeights(userInteractionsList as any[]);
      
      // Update user preferences in database
      for (const [category, weight] of Object.entries(preferenceWeights)) {
        await this.db.query(
          `INSERT INTO user_preferences (user_id, category, preference_value, weight, updated_at)
           VALUES ($1, $2, $3, $4, NOW())
           ON CONFLICT (user_id, category) 
           DO UPDATE SET weight = EXCLUDED.weight, updated_at = NOW()`,
          [userId, category, 'auto_generated', weight]
        );
      }
    }
  }

  private async calculatePreferenceWeights(interactions: any[]): Promise<Record<string, number>> {
    // Simple implementation - in a real scenario, this would be more sophisticated
    const categoryWeights: Record<string, number> = {};
    
    for (const interaction of interactions) {
      // Get content category from database
      try {
        const result = await this.db.query(
          'SELECT category FROM content_items WHERE id = $1',
          [interaction.content_item_id]
        );
        
        const category = result.rows.length > 0 ? result.rows[0].category : 'default';
        
        if (!categoryWeights[category]) {
          categoryWeights[category] = 0;
        }
        
        // Weight based on interaction type
        let weight = 0;
        switch (interaction.interaction_type) {
          case 'view':
            weight = 1;
            break;
          case 'like':
            weight = 2;
            break;
          case 'share':
            weight = 3;
            break;
          case 'comment':
            weight = 4;
            break;
          default:
            weight = 1;
        }
        
        categoryWeights[category] += weight;
      } catch (error) {
        console.error('Failed to get content category:', error);
        // Use default category if we can't fetch it
        const category = 'default';
        if (!categoryWeights[category]) {
          categoryWeights[category] = 0;
        }
        categoryWeights[category] += 1;
      }
    }
    
    return categoryWeights;
  }

  private async updateContentEngagementScores(interactions: any[]): Promise<void> {
    // Group interactions by content item
    const contentInteractionsMap = interactions.reduce((acc, interaction) => {
      if (!acc[interaction.content_item_id]) {
        acc[interaction.content_item_id] = [];
      }
      acc[interaction.content_item_id].push(interaction);
      return acc;
    }, {} as Record<string, any[]>);
    
    // Update engagement scores for each content item
    for (const [contentId, contentInteractionsList] of Object.entries(contentInteractionsMap)) {
      // Calculate engagement score
      let score = 0;
      for (const interaction of contentInteractionsList as any[]) {
        switch (interaction.interaction_type) {
          case 'view':
            score += 1;
            break;
          case 'like':
            score += 2;
            break;
          case 'share':
            score += 3;
            break;
          case 'comment':
            score += 4;
            break;
          default:
            score += 1;
        }
      }
      
      // Update content item in database
      await this.db.query(
        `UPDATE content_items 
         SET engagement_score = $1, updated_at = NOW()
         WHERE id = $2`,
        [score, contentId]
      );
    }
  }

  private async storeTrainingData(interactions: any[]): Promise<void> {
    // Store processed data in ClickHouse for model training
    const trainingData = interactions.map(interaction => ({
      user_id: interaction.user_id,
      content_item_id: interaction.content_item_id,
      interaction_type: interaction.interaction_type,
      timestamp: interaction.timestamp,
      processed_at: new Date().toISOString()
    }));
    
    try {
      // Insert into ClickHouse for model training
      for (const data of trainingData) {
        await this.clickhouse.query(`
          INSERT INTO model_training_data 
          (user_id, content_item_id, interaction_type, timestamp, processed_at)
          VALUES 
          ('${data.user_id}', '${data.content_item_id}', '${data.interaction_type}', '${data.timestamp}', '${data.processed_at}')
        `);
      }
      
      console.log(`Stored ${trainingData.length} records for model training`);
    } catch (error) {
      console.error('Failed to store training data in ClickHouse:', error);
      // In test environments, we don't want to throw errors for missing services
      if (process.env.NODE_ENV !== 'test') {
        throw error;
      }
    }
  }
}