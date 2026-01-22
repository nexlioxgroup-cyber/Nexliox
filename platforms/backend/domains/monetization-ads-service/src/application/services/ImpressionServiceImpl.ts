import { Impression } from '../../domain/models/Impression';
import { ImpressionRepository } from '../../domain/repositories/ImpressionRepository';
import { ImpressionService } from './ImpressionService';
import { FrequencyCappingService } from './FrequencyCappingService';
import { CampaignRepository } from '../../domain/repositories/CampaignRepository';
import { CoinEarningsService } from './CoinEarningsService';
import { UpdateCoinsRequest, CoinSourceType } from '../../domain/models';
import { metrics } from '@opentelemetry/api';

// Get a meter for our service
const meter = metrics.getMeter('monetization-ads-service');

// Create metrics
const impressionsTrackedCounter = meter.createCounter('impressions_tracked_total', {
  description: 'Total number of impressions tracked'
});

const impressionErrorsCounter = meter.createCounter('impression_errors_total', {
  description: 'Total number of impression tracking errors'
});

const frequencyCappedCounter = meter.createCounter('frequency_capped_impressions_total', {
  description: 'Total number of impressions blocked by frequency capping'
});

const coinsEarnedFromImpressionsCounter = meter.createCounter('coins_earned_from_impressions_total', {
  description: 'Total number of coins earned from impressions'
});

export class ImpressionServiceImpl implements ImpressionService {
  constructor(
    private impressionRepository: ImpressionRepository,
    private campaignRepository: CampaignRepository,
    private frequencyCappingService: FrequencyCappingService,
    private coinEarningsService: CoinEarningsService
  ) {}

  async trackImpression(
    auctionId: string,
    campaignId: string,
    creativeId: string,
    userId: string,
    adPlacementId: string,
    viewabilityScore: number,
    timeInView: number,
    viewportWidth: number,
    viewportHeight: number,
    screenWidth: number,
    screenHeight: number,
    context: {
      pageUrl: string;
      referrer: string;
      userAgent: string;
      ipAddress: string;
    },
    metadata?: any
  ): Promise<Impression> {
    try {
      // Check if frequency capping is enabled for this campaign
      const campaign = await this.campaignRepository.findById(campaignId);
      
      if (campaign) {
        const isCapped = await this.frequencyCappingService.isFrequencyCapReached(
          userId,
          campaignId,
          campaign.frequencyCap,
          campaign.frequencyCapPeriod
        );
        
        // If user has reached frequency cap, don't track this impression
        if (isCapped) {
          // Record frequency capped impression
          frequencyCappedCounter.add(1, { 
            campaign_id: campaignId,
            user_id: userId
          });
          
          throw new Error('User has reached frequency cap for this campaign');
        }
        
        // Record this impression for frequency capping
        await this.frequencyCappingService.recordImpression(userId, campaignId);
      }

      const impressionData = {
        auctionId,
        campaignId,
        creativeId,
        userId,
        adPlacementId,
        viewabilityScore,
        timeInView,
        viewportWidth,
        viewportHeight,
        screenWidth,
        screenHeight,
        context,
        metadata
      };

      const result = await this.impressionRepository.create(impressionData);
      
      // Record successful impression tracking
      impressionsTrackedCounter.add(1, { 
        campaign_id: campaignId,
        creative_id: creativeId,
        ad_placement_id: adPlacementId,
        viewability_score: viewabilityScore.toString()
      });
      
      // Award coins to the user for the impression
      try {
        // Award 1 coin per impression as an example
        // In a real system, this might vary based on impression quality, campaign, etc.
        const coinsToAward = 1;
        
        await this.coinEarningsService.earnCoins({
          userId,
          amount: coinsToAward,
          reason: 'Ad impression viewed',
          sourceType: CoinSourceType.AD_IMPRESSION,
          sourceId: result.id,
          metadata: {
            campaignId,
            creativeId,
            adPlacementId,
            viewabilityScore
          }
        });
        
        // Record coins earned metric
        coinsEarnedFromImpressionsCounter.add(coinsToAward, { 
          campaign_id: campaignId,
          user_id: userId
        });
      } catch (coinError) {
        // If coin awarding fails, we don't want to fail the impression tracking,
        // but we should log the error
        console.error('Failed to award coins for impression:', coinError);
      }
      
      return result;
    } catch (error) {
      // Record error
      impressionErrorsCounter.add(1, { 
        operation: 'track_impression',
        campaign_id: campaignId
      });
      
      throw error;
    }
  }

  async getImpressionById(id: string): Promise<Impression | null> {
    return this.impressionRepository.findById(id);
  }

  async getImpressionsByAuctionId(auctionId: string): Promise<Impression[]> {
    return this.impressionRepository.findByAuctionId(auctionId);
  }

  async getImpressionsByCampaignId(campaignId: string): Promise<Impression[]> {
    return this.impressionRepository.findByCampaignId(campaignId);
  }

  async getImpressionsByCreativeId(creativeId: string): Promise<Impression[]> {
    return this.impressionRepository.findByCreativeId(creativeId);
  }

  async deleteImpression(id: string): Promise<void> {
    return this.impressionRepository.delete(id);
  }

  async getImpressionsCount(since: Date): Promise<number> {
    return this.impressionRepository.getImpressionsCount(since);
  }
}