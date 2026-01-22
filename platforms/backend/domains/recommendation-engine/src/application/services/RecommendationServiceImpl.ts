import { RecommendationService, GenerateRecommendationsRequest } from './RecommendationService';
import { Recommendation, RecommendationEntity, RecommendationFeedback } from '../../domain/models/Recommendation';
import { ContentItem } from '../../domain/models/ContentItem';
import { UserPreference } from '../../domain/models/UserPreference';
import { RecommendationRepository } from '../../domain/repositories/RecommendationRepository';
import { ContentItemRepository } from '../../domain/repositories/ContentItemRepository';
import { UserPreferenceRepository } from '../../domain/repositories/UserPreferenceRepository';
import { ClickHouseAnalyticsClient } from '../../infrastructure/analytics/ClickHouseClient';
import { KafkaEventBus, RecommendationEvent, UserInteractionEvent, FeedbackEvent } from '../../infrastructure/eventbus/KafkaClient';
import { AiGatewayClient, RankResponse } from '../../infrastructure/ai/AiGatewayClient';
import { recommendationLatency, serveQPS, modelVersionDistribution, ctr, freshnessRatio, diversityScore } from '../../infrastructure/observability/metrics';
import { AnonymizationService } from '../../infrastructure/security/AnonymizationService';

export class RecommendationServiceImpl implements RecommendationService {
  // Business rule constants
  private readonly SAFETY_FILTER_THRESHOLD = 0.8;
  private readonly FRESHNESS_MIX = 0.2; // 20% of feed < 6 hours old
  private readonly MAX_ITEMS_PER_AUTHOR = 2;
  private readonly clickHouseClient: ClickHouseAnalyticsClient;
  private readonly kafkaClient: KafkaEventBus;
  private readonly aiClient: AiGatewayClient;
  private readonly anonymizationService: AnonymizationService;

  constructor(
    private readonly recommendationRepository: RecommendationRepository,
    private readonly contentItemRepository: ContentItemRepository,
    private readonly userPreferenceRepository: UserPreferenceRepository
  ) {
    this.clickHouseClient = new ClickHouseAnalyticsClient();
    this.kafkaClient = new KafkaEventBus();
    this.aiClient = new AiGatewayClient();
    this.anonymizationService = new AnonymizationService();
    
    // Initialize external service connections
    this.initializeExternalServices();
  }
  
  private async initializeExternalServices(): Promise<void> {
    try {
      // Connect to Kafka (errors are expected in test environments)
      // await this.kafkaClient.connect();
      // Note: In a real environment, we would connect to Kafka here
      // For now, we'll just log that initialization is happening
      console.log('Kafka client initialized (connection deferred to actual use)');
    } catch (error) {
      console.warn('Failed to initialize external services:', error);
    }
  }

  async generateRecommendations(request: GenerateRecommendationsRequest): Promise<Recommendation[]> {
    const startTime = Date.now();
    const { userId, limit = 10, context = {}, algorithmMode = 'personalized', customPriority, includeLocation, radius, seasonalTheme, discoveryMode } = request;
    
    // Record QPS metric
    serveQPS.inc();
    
    // Get user preferences
    const userPreferences = await this.userPreferenceRepository.findByUserId(userId);
    
    // Check if user has opted out of personalization
    const hasPersonalizationOptOut = userPreferences.some(pref => pref.personalizationOptOut);
    
    // Get content items based on algorithm mode
    let contentItems: ContentItem[] = [];
    
    if (algorithmMode === 'chronological') {
      // Chronological mode: Get latest content items
      contentItems = await this.contentItemRepository.findLatest(limit * 2);
    } else if (algorithmMode === 'popularity') {
      // Popularity mode: Get most popular content items
      contentItems = await this.contentItemRepository.findPopular(limit * 2);
    } else if (algorithmMode === 'custom') {
      // Custom priority mode: Apply user-defined priority
      contentItems = await this.getCustomPriorityContent(customPriority, limit * 2);
    } else {
      // Default personalized mode
      if (!hasPersonalizationOptOut && userPreferences.length > 0) {
        // Get content items matching user preferences
        const preferredCategories = userPreferences.map(pref => pref.category);
        const preferredTags = userPreferences.flatMap(pref => pref.preferenceValue.split(','));
        
        // Get content by categories
        const categoryContentPromises = preferredCategories.map(category => 
          this.contentItemRepository.findByCategory(category)
        );
        const categoryContents = await Promise.all(categoryContentPromises);
        
        // Get content by tags
        const tagContent = await this.contentItemRepository.findByTags(preferredTags);
        
        // Combine and deduplicate content
        const allContent = [...categoryContents.flat(), ...tagContent];
        const uniqueContent = Array.from(new Map(allContent.map(item => [item.id, item])).values());
        
        // Sort by engagement score
        contentItems = uniqueContent.sort((a, b) => b.engagementScore - a.engagementScore);
      } else {
        // Get popular content if no preferences or user opted out of personalization
        contentItems = await this.contentItemRepository.findPopular(limit * 2);
      }
    }
    
    // Apply seasonal theme filtering if specified
    if (seasonalTheme) {
      contentItems = await this.applySeasonalTheme(contentItems, seasonalTheme);
    }
    
    // Apply discovery mode filtering if specified
    if (discoveryMode) {
      contentItems = await this.applyDiscoveryMode(contentItems, discoveryMode);
    }
    
    // Apply safety filtering
    contentItems = this.applySafetyFiltering(contentItems);
    
    // Apply freshness mixing
    contentItems = this.applyFreshnessMixing(contentItems);
    
    // Apply diversity constraints
    contentItems = this.applyDiversityConstraints(contentItems);
    
    // Limit content items
    contentItems = contentItems.slice(0, limit * 2);
    
    // Enrich features using AI Gateway
    let enrichedContentItems = contentItems;
    try {
      const enrichedResult = await this.aiClient.enrichFeatures(contentItems);
      if (enrichedResult && Array.isArray(enrichedResult)) {
        enrichedContentItems = enrichedResult;
      }
    } catch (error) {
      console.error('Failed to enrich features with AI Gateway, using original content items:', error);
    }
    
    // Create candidates array with features for AI ranking
    const candidates = enrichedContentItems.slice(0, limit).map((contentItem, index) => ({
      id: contentItem.id,
      type: contentItem.category, // Use category as type since ContentItem doesn't have a type property
      score: contentItem.engagementScore,
      metadata: {
        title: contentItem.title,
        description: contentItem.description,
        category: contentItem.category,
        tags: contentItem.tags
      },
      features: {
        engagementScore: contentItem.engagementScore,
        createdAt: contentItem.createdAt,
        authorId: contentItem.authorId,
        safetyPenalty: contentItem.safetyPenalty || 0
      },
      rank: index + 1
    }));
    
    // Use AI Gateway to rank candidates
    let rankedCandidates = candidates;
    // Don't use AI ranking in zero-algorithm modes (chronological, popularity) to avoid behavioral tracking
    if (algorithmMode !== 'chronological' && algorithmMode !== 'popularity') {
      try {
        const rankResponse: RankResponse = await this.aiClient.rankCandidates(candidates, {
          userId,
          userPreferences: hasPersonalizationOptOut ? [] : userPreferences, // Don't send preferences if user opted out
          context,
          timestamp: new Date().toISOString()
        });
        rankedCandidates = rankResponse.rankedList;
      } catch (error) {
        console.error('Failed to rank candidates with AI Gateway, using default ranking:', error);
        // If AI ranking fails, use the default ranking based on engagement score
      }
    } else {
      // For zero-algorithm modes, use default ranking (chronological or popularity)
      if (algorithmMode === 'chronological') {
        // Sort by creation date (newest first)
        rankedCandidates = [...candidates].sort((a, b) => 
          new Date(b.features.createdAt).getTime() - new Date(a.features.createdAt).getTime()
        );
      } else {
        // For popularity mode, keep the original engagement-based ranking
        rankedCandidates = [...candidates].sort((a, b) => b.score - a.score);
      }
    }
    
    // Create recommendation with ranked candidates and context
    const recommendation = RecommendationEntity.create(
      userId,
      rankedCandidates,
      {
        ...context,
        requestTime: new Date().toISOString(),
        userPreferences: userPreferences.map(pref => ({
          category: pref.category,
          preferenceValue: pref.preferenceValue,
          weight: pref.weight
        })),
        personalizationOptOut: hasPersonalizationOptOut
      }
    );
    
    // Record latency metric
    const latency = (Date.now() - startTime) / 1000;
    recommendationLatency.observe({ algorithm_version: process.env.MODEL_VERSION || 'default' }, latency);
    
    // Record model version distribution
    modelVersionDistribution.inc({ model_version: process.env.MODEL_VERSION || 'default' });
    
    // Save recommendation
    const savedRecommendation = await this.recommendationRepository.save(recommendation);
    
    // Record impression in ClickHouse
    await this.recordImpression(savedRecommendation);
    
    // Send recommendation event to Kafka
    await this.sendRecommendationEvent(savedRecommendation);
    
    return [savedRecommendation];
  }

  async getRecommendationsByUserId(userId: string, limit: number = 10): Promise<Recommendation[]> {
    return this.recommendationRepository.findByUserId(userId);
  }

  async getRecommendationById(id: string): Promise<Recommendation | null> {
    return this.recommendationRepository.findById(id);
  }

  async recordUserInteraction(userId: string, contentItemId: string, interactionType: string): Promise<void> {
    // This would typically update user preferences based on interactions
    // For now, we'll just log the interaction
    console.log(`User ${userId} interacted with content ${contentItemId} via ${interactionType}`);
    
    // Record CTR metric for click interactions
    if (interactionType === 'click') {
      ctr.inc();
    }
    
    // Send user interaction event to Kafka
    const event: UserInteractionEvent = {
      eventType: 'user_interaction',
      userId,
      contentItemId,
      interactionType,
      timestamp: new Date().toISOString()
    };
    
    await this.kafkaClient.sendUserInteractionEvent(event);
  }

  async refreshUserRecommendations(userId: string): Promise<Recommendation[]> {
    // Generate new recommendations
    return this.generateRecommendations({ userId });
  }

  async recordFeedback(feedback: RecommendationFeedback): Promise<void> {
    await this.recommendationRepository.recordFeedback(feedback);
    
    // Also record in ClickHouse for analytics
    await this.clickHouseClient.recordFeedback({
      recommendation_id: feedback.recommendationId,
      candidate_id: feedback.candidateId,
      feedback: feedback.feedback,
      timestamp: feedback.timestamp.toISOString(),
      user_id: feedback.recommendationId.split('-')[0] // Extract user ID from recommendation ID
    });
    
    // Send feedback to AI Gateway for model tuning
    try {
      await this.aiClient.sendFeedback({
        recommendationId: feedback.recommendationId,
        candidateId: feedback.candidateId,
        feedback: feedback.feedback,
        timestamp: feedback.timestamp.toISOString()
      });
    } catch (error) {
      console.error('Failed to send feedback to AI Gateway:', error);
    }
    
    // Send feedback event to Kafka
    const event: FeedbackEvent = {
      eventType: 'feedback_recorded',
      recommendationId: feedback.recommendationId,
      candidateId: feedback.candidateId,
      feedback: feedback.feedback,
      timestamp: feedback.timestamp.toISOString()
    };
    
    await this.kafkaClient.sendFeedbackEvent(event);
  }

  private async recordImpression(recommendation: Recommendation): Promise<void> {
    try {
      // Anonymize data before recording
      const anonymizedData = this.anonymizationService.anonymizeUserData({
        recommendation_id: recommendation.id,
        user_id: recommendation.userId,
        candidates_count: recommendation.candidates.length,
        context: recommendation.context,
        timestamp: recommendation.createdAt.toISOString()
      });
      
      // Record impression in ClickHouse for analytics
      await this.clickHouseClient.recordImpression({
        recommendation_id: anonymizedData.recommendation_id,
        user_id: anonymizedData.user_id,
        candidates_count: anonymizedData.candidates_count,
        context: JSON.stringify(anonymizedData.context),
        timestamp: anonymizedData.timestamp
      });
      
      // Record detailed recommendation served data
      await this.clickHouseClient.recordRecommendationServed({
        recommendation_id: anonymizedData.recommendation_id,
        user_id: anonymizedData.user_id,
        served_at: recommendation.servedAt?.toISOString() || new Date().toISOString(),
        candidates_count: anonymizedData.candidates_count,
        context: JSON.stringify(anonymizedData.context),
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      console.error('Failed to record impression:', error);
    }
  }

  private async sendRecommendationEvent(recommendation: Recommendation): Promise<void> {
    try {
      const event: RecommendationEvent = {
        eventType: 'recommendation_generated',
        recommendationId: recommendation.id,
        userId: recommendation.userId,
        candidatesCount: recommendation.candidates.length,
        timestamp: recommendation.createdAt.toISOString(),
        context: recommendation.context
      };
      
      await this.kafkaClient.sendRecommendationEvent(event);
      
      // Record model metrics
      const modelVersion = process.env.MODEL_VERSION || 'default';
      await this.clickHouseClient.recordModelMetrics({
        recommendation_id: recommendation.id,
        model_version: modelVersion,
        candidates_count: recommendation.candidates.length,
        timestamp: recommendation.createdAt.toISOString()
      });
    } catch (error) {
      console.error('Failed to send recommendation event:', error);
    }
  }

  private applySafetyFiltering(contentItems: ContentItem[]): ContentItem[] {
    // Filter out items with safety penalty above threshold
    return contentItems.filter(item => {
      // Use actual safety penalty if available, otherwise default to 0
      const safetyPenalty = item.safetyPenalty || 0;
      return safetyPenalty <= this.SAFETY_FILTER_THRESHOLD;
    });
  }

  private applyFreshnessMixing(contentItems: ContentItem[]): ContentItem[] {
    const sixHoursAgo = new Date(Date.now() - 6 * 60 * 60 * 1000);
    const recentItems = contentItems.filter(item => item.createdAt > sixHoursAgo);
    const olderItems = contentItems.filter(item => item.createdAt <= sixHoursAgo);
    
    // Ensure exactly 20% of items are recent
    const desiredRecentCount = Math.ceil(contentItems.length * this.FRESHNESS_MIX);
    const actualRecentCount = recentItems.length;
    
    if (actualRecentCount >= desiredRecentCount) {
      // We have enough recent items, take the required number of recent items and fill the rest with older items
      const selectedRecentItems = recentItems.slice(0, desiredRecentCount);
      const remainingSlots = contentItems.length - desiredRecentCount;
      const selectedOlderItems = olderItems.slice(0, remainingSlots);
      
      // Combine and sort by engagement score
      return [...selectedRecentItems, ...selectedOlderItems].sort((a, b) => b.engagementScore - a.engagementScore);
    } else {
      // We don't have enough recent items, take all recent items and fill the rest with older items
      const remainingSlots = contentItems.length - actualRecentCount;
      const selectedOlderItems = olderItems.slice(0, remainingSlots);
      
      // Combine and sort by engagement score
      return [...recentItems, ...selectedOlderItems].sort((a, b) => b.engagementScore - a.engagementScore);
    }
  }

  private applyDiversityConstraints(contentItems: ContentItem[]): ContentItem[] {
    const authorItemCount: Record<string, number> = {};
    const result: ContentItem[] = [];
    
    // Process items in order of engagement score (highest first)
    const sortedItems = [...contentItems].sort((a, b) => b.engagementScore - a.engagementScore);
    
    for (const item of sortedItems) {
      const currentCount = authorItemCount[item.authorId] || 0;
      if (currentCount < this.MAX_ITEMS_PER_AUTHOR) {
        authorItemCount[item.authorId] = currentCount + 1;
        result.push(item);
      }
      // If we've reached the desired limit, stop processing
      if (result.length >= contentItems.length) {
        break;
      }
    }
    
    return result;
  }

  // This method is no longer needed as we're using the actual safetyPenalty field
  // private calculateSafetyPenalty(contentItem: ContentItem): number {
  //   // Simulate safety penalty calculation
  //   // In a real implementation, this would use actual safety metrics
  //   return Math.random() * 0.5; // Random value between 0 and 0.5 for simulation
  // }

  private calculatePreferenceBoost(contentItem: ContentItem, userPreferences: UserPreference[]): number {
    if (userPreferences.length === 0) {
      return 0;
    }
    
    let boost = 0;
    
    // Check category match
    const categoryMatch = userPreferences.find(pref => pref.category === contentItem.category);
    if (categoryMatch) {
      boost += 0.1 * categoryMatch.weight;
    }
    
    // Check tag matches
    const tagMatches = userPreferences.filter(pref => 
      contentItem.tags.some(tag => tag.includes(pref.preferenceValue))
    );
    
    boost += tagMatches.reduce((sum, pref) => sum + (0.05 * pref.weight), 0);
    
    return Math.min(0.5, boost); // Cap at 50% boost
  }

  private async sendPerformanceMetrics(metrics: any): Promise<void> {
    try {
      await this.kafkaClient.sendPerformanceMetricsEvent({
        eventType: 'performance_metrics',
        metrics,
        timestamp: new Date().toISOString()
      });
    } catch (error) {
      console.error('Failed to send performance metrics:', error);
    }
  }

  private async getCustomPriorityContent(customPriority?: string, limit: number = 10): Promise<ContentItem[]> {
    if (!customPriority) {
      // If no custom priority is specified, default to popular content
      return await this.contentItemRepository.findPopular(limit);
    }

    // Parse custom priority (e.g., 'category:tech,engagement:desc,author:johndoe')
    const priorityParts = customPriority.split(',');
    
    // Default to popular content
    let contentItems: ContentItem[] = [];
    
    for (const part of priorityParts) {
      const [key, value] = part.split(':');
      
      if (key === 'category' && value) {
        contentItems = await this.contentItemRepository.findByCategory(value);
        break; // Use first matching category
      } else if (key === 'author' && value) {
        contentItems = await this.contentItemRepository.findByAuthorId(value);
        break; // Use first matching author
      }
    }
    
    // If no specific category or author was found, fall back to popular content
    if (contentItems.length === 0) {
      contentItems = await this.contentItemRepository.findPopular(limit);
    }
    
    // Sort by custom priority if specified
    if (customPriority.includes('engagement:desc')) {
      contentItems = contentItems.sort((a, b) => b.engagementScore - a.engagementScore);
    } else if (customPriority.includes('engagement:asc')) {
      contentItems = contentItems.sort((a, b) => a.engagementScore - b.engagementScore);
    } else if (customPriority.includes('date:desc')) {
      contentItems = contentItems.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
    } else if (customPriority.includes('date:asc')) {
      contentItems = contentItems.sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
    }
    
    return contentItems.slice(0, limit);
  }

  private async applySeasonalTheme(contentItems: ContentItem[], seasonalTheme: string): Promise<ContentItem[]> {
    // Filter content based on seasonal theme
    // In a real implementation, this would match content to seasonal categories
    
    // Define seasonal themes and their associated categories
    const seasonalCategories: Record<string, string[]> = {
      'winter': ['holiday', 'snow', 'winter', 'christmas', 'new-year', 'cozy'],
      'spring': ['spring', 'flowers', 'renewal', 'fresh', 'garden', 'outdoor'],
      'summer': ['summer', 'beach', 'outdoor', 'vacation', 'sun', 'festival'],
      'autumn': ['autumn', 'fall', 'harvest', 'cozy', 'warm', 'outdoor'],
      'halloween': ['halloween', 'spooky', 'horror', 'costume'],
      'thanksgiving': ['thanksgiving', 'family', 'gratitude', 'feast'],
      'valentine': ['valentine', 'love', 'romance', 'heart'],
      'easter': ['easter', 'spring', 'rebirth', 'eggs', 'family']
    };
    
    const themeCategories = seasonalCategories[seasonalTheme.toLowerCase()] || [];
    
    if (themeCategories.length === 0) {
      // If no specific categories for theme, return all content items
      return contentItems;
    }
    
    // Filter content items based on seasonal categories or tags
    return contentItems.filter(item => {
      // Check if item's category matches seasonal theme
      const categoryMatch = themeCategories.some(cat => 
        item.category.toLowerCase().includes(cat)
      );
      
      if (categoryMatch) return true;
      
      // Check if any of the item's tags match seasonal theme
      const tagMatch = item.tags.some(tag => 
        themeCategories.some(cat => tag.toLowerCase().includes(cat))
      );
      
      return tagMatch;
    });
  }

  private async applyDiscoveryMode(contentItems: ContentItem[], discoveryMode: string): Promise<ContentItem[]> {
    // Apply different discovery modes based on the specified mode
    switch (discoveryMode) {
      case 'trending':
        // Return trending content (highest engagement in recent time)
        return contentItems.sort((a, b) => b.engagementScore - a.engagementScore);
      
      case 'local':
        // For local discovery, we would filter by location tags
        // This is a simplified implementation
        return contentItems;
        
      case 'similar':
        // For similar content discovery, we would use content similarity algorithms
        // This is a simplified implementation
        return contentItems;
        
      case 'default':
      default:
        // Return content as is
        return contentItems;
    }
  }

  async discoverLocalUsers(userId: string, radius: number = 50, interests?: string[]): Promise<any[]> {
    // For location-based discovery, we need to get the user's location from context
    // In a real implementation, this would come from a user profile service
    // For now, we'll use a mock implementation
    
    // Mock implementation - in a real system, this would call a user discovery service
    // that can find users within a radius with similar interests
    const nearbyUsers = [];
    
    // Mock user location data for demonstration
    const mockUserLocation = {
      latitude: 37.7749,
      longitude: -122.4194
    };
    
    for (let i = 0; i < 5; i++) {
      nearbyUsers.push({
        id: `user_${userId}_nearby_${i}`,
        name: `Nearby User ${i+1}`,
        distance: Math.random() * radius,
        interests: interests || ['common', 'interest'],
        matchScore: Math.random(),
        location: {
          latitude: mockUserLocation.latitude + (Math.random() - 0.5) * 0.1, // Small variation around user's location
          longitude: mockUserLocation.longitude + (Math.random() - 0.5) * 0.1
        }
      });
    }
    
    return nearbyUsers;
  }

  async discoverLocalStories(userId: string, radius: number = 50, limit: number = 10): Promise<any[]> {
    // Mock implementation - in a real system, this would query for content near the user
    
    // Mock user location data for demonstration
    const mockUserLocation = {
      latitude: 37.7749,
      longitude: -122.4194
    };
    
    const localStories = [];
    
    for (let i = 0; i < limit; i++) {
      localStories.push({
        id: `story_${userId}_local_${i}`,
        title: `Local Story ${i+1}`,
        content: `This is a story from your local area`,
        author: `Local Author ${i+1}`,
        location: {
          latitude: mockUserLocation.latitude + (Math.random() - 0.5) * 0.1,
          longitude: mockUserLocation.longitude + (Math.random() - 0.5) * 0.1
        },
        distance: Math.random() * radius,
        engagementScore: Math.random() * 100,
        createdAt: new Date(Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000) // Within last week
      });
    }
    
    return localStories;
  }
}