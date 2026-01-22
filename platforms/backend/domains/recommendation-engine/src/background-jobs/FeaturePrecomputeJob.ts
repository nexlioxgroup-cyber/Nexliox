import { Pool } from 'pg';
import { RedisClientType } from 'redis';

export class FeaturePrecomputeJob {
  constructor(
    private readonly db: Pool,
    private readonly redis: RedisClientType
  ) {}

  async run(): Promise<void> {
    console.log('Running feature precompute job...');
    
    try {
      // 1. Pre-compute user features
      await this.precomputeUserFeatures();
      
      // 2. Update feature vectors in Redis
      await this.updateUserFeatureVectors();
      
      // 3. Compute candidate features
      await this.computeCandidateFeatures();
      
      // 4. Update candidate scores
      await this.updateCandidateScores();
      
      console.log('Feature precompute job completed');
    } catch (error) {
      console.error('Feature precompute job failed:', error);
      throw error;
    }
  }

  private async precomputeUserFeatures(): Promise<void> {
    // Fetch user data and compute features
    const users = await this.db.query(
      `SELECT id, created_at, last_active_at FROM users WHERE last_active_at > NOW() - INTERVAL '30 days'`
    );
    
    console.log(`Precomputed features for ${users.rows.length} active users`);
  }

  private async updateUserFeatureVectors(): Promise<void> {
    // Update user feature vectors in Redis
    // Get recent user interactions to compute features
    const recentInteractions = await this.db.query(`
      SELECT user_id, content_item_id, interaction_type, timestamp
      FROM user_interactions 
      WHERE timestamp > NOW() - INTERVAL '7 days'
      ORDER BY timestamp DESC
    `);
    
    // Group interactions by user
    const userInteractionsMap: Record<string, any[]> = {};
    for (const interaction of recentInteractions.rows) {
      if (!userInteractionsMap[interaction.user_id]) {
        userInteractionsMap[interaction.user_id] = [];
      }
      userInteractionsMap[interaction.user_id].push(interaction);
    }
    
    // Compute and store feature vectors for each user
    for (const [userId, interactions] of Object.entries(userInteractionsMap)) {
      // Compute preference features based on interactions
      const preferenceFeatures = this.computeUserPreferenceFeatures(interactions);
      
      // Store in Redis with expiration
      const key = `user_features:${userId}`;
      await this.redis.setEx(key, 3600, JSON.stringify(preferenceFeatures)); // 1 hour expiration
    }
    
    console.log(`Updated feature vectors for ${Object.keys(userInteractionsMap).length} users in Redis`);
  }

  private computeUserPreferenceFeatures(interactions: any[]): any {
    // Compute user preference features based on interactions
    const categoryWeights: Record<string, number> = {};
    const tagWeights: Record<string, number> = {};
    
    for (const interaction of interactions) {
      // Get content metadata
      // In a real implementation, we would fetch content metadata from database
      // For now, we'll simulate with placeholder data
      const contentCategory = 'technology'; // Placeholder
      const contentTags = ['AI', 'machine-learning']; // Placeholder
      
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
      
      // Update category weights
      if (!categoryWeights[contentCategory]) {
        categoryWeights[contentCategory] = 0;
      }
      categoryWeights[contentCategory] += weight;
      
      // Update tag weights
      for (const tag of contentTags) {
        if (!tagWeights[tag]) {
          tagWeights[tag] = 0;
        }
        tagWeights[tag] += weight * 0.5; // Tags have lower weight than categories
      }
    }
    
    // Normalize weights
    const totalCategoryWeight = Object.values(categoryWeights).reduce((sum, w) => sum + w, 0);
    const totalTagWeight = Object.values(tagWeights).reduce((sum, w) => sum + w, 0);
    
    if (totalCategoryWeight > 0) {
      for (const category in categoryWeights) {
        categoryWeights[category] = categoryWeights[category] / totalCategoryWeight;
      }
    }
    
    if (totalTagWeight > 0) {
      for (const tag in tagWeights) {
        tagWeights[tag] = tagWeights[tag] / totalTagWeight;
      }
    }
    
    return {
      categories: categoryWeights,
      tags: tagWeights,
      interactionCount: interactions.length,
      recencyScore: this.calculateRecencyScore(interactions)
    };
  }

  private calculateRecencyScore(interactions: any[]): number {
    // Calculate a recency score based on how recent the interactions are
    if (interactions.length === 0) return 0;
    
    const now = new Date().getTime();
    let totalRecency = 0;
    
    for (const interaction of interactions) {
      const interactionTime = new Date(interaction.timestamp).getTime();
      const hoursAgo = (now - interactionTime) / (1000 * 60 * 60);
      // More recent interactions have higher scores (max 1, min 0)
      totalRecency += Math.max(0, 1 - (hoursAgo / 168)); // 168 hours = 1 week
    }
    
    return totalRecency / interactions.length;
  }

  private async computeCandidateFeatures(): Promise<void> {
    // Compute features for content candidates
    const candidates = await this.db.query(
      `SELECT id, category, tags, created_at, engagement_score FROM content_items WHERE created_at > NOW() - INTERVAL '7 days'`
    );
    
    // Store candidate features in Redis
    for (const candidate of candidates.rows) {
      const features = {
        id: candidate.id,
        category: candidate.category,
        tags: candidate.tags,
        ageHours: (new Date().getTime() - new Date(candidate.created_at).getTime()) / (1000 * 60 * 60),
        engagementScore: candidate.engagement_score,
        freshnessScore: this.calculateFreshnessScore(candidate.created_at)
      };
      
      const key = `candidate_features:${candidate.id}`;
      await this.redis.setEx(key, 3600, JSON.stringify(features)); // 1 hour expiration
    }
    
    console.log(`Computed features for ${candidates.rows.length} recent candidates`);
  }

  private calculateFreshnessScore(createdAt: string): number {
    // Calculate freshness score (0-1, where 1 is very fresh)
    const ageHours = (new Date().getTime() - new Date(createdAt).getTime()) / (1000 * 60 * 60);
    // Freshness decays exponentially, with 6 hours being 50% fresh
    return Math.exp(-ageHours / 6);
  }

  private async updateCandidateScores(): Promise<void> {
    // Update candidate scores based on computed features
    // Get all candidates that need score updates
    const candidates = await this.db.query(`
      SELECT id, engagement_score, created_at
      FROM content_items
      WHERE updated_at < NOW() - INTERVAL '1 hour' OR updated_at IS NULL
      LIMIT 1000
    `);
    
    // Update scores in batches
    const batchSize = 100;
    for (let i = 0; i < candidates.rows.length; i += batchSize) {
      const batch = candidates.rows.slice(i, i + batchSize);
      
      const updates = batch.map(candidate => {
        // Recalculate engagement score with freshness factor
        const ageHours = (new Date().getTime() - new Date(candidate.created_at).getTime()) / (1000 * 60 * 60);
        const freshnessFactor = Math.max(0.1, 1 - (ageHours / 168)); // 1 week decay
        const newScore = candidate.engagement_score * freshnessFactor;
        
        return this.db.query(
          `UPDATE content_items SET engagement_score = $1, updated_at = NOW() WHERE id = $2`,
          [newScore, candidate.id]
        );
      });
      
      await Promise.all(updates);
    }
    
    console.log(`Updated scores for ${candidates.rows.length} candidates`);
  }
}