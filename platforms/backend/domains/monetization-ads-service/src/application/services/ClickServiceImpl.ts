import { Click } from '../../domain/models/Click';
import { ClickRepository } from '../../domain/repositories/ClickRepository';
import { ClickService } from './ClickService';
import { CoinEarningsService } from './CoinEarningsService';
import { UpdateCoinsRequest, CoinSourceType } from '../../domain/models';
import { metrics } from '@opentelemetry/api';

// Get a meter for our service
const meter = metrics.getMeter('monetization-ads-service');

// Create metrics
const clicksTrackedCounter = meter.createCounter('clicks_tracked_total', {
  description: 'Total number of clicks tracked'
});

const coinsEarnedFromClicksCounter = meter.createCounter('coins_earned_from_clicks_total', {
  description: 'Total number of coins earned from clicks'
});

export class ClickServiceImpl implements ClickService {
  constructor(
    private clickRepository: ClickRepository,
    private coinEarningsService: CoinEarningsService
  ) {}

  async trackClick(
    impressionId: string,
    auctionId: string,
    campaignId: string,
    creativeId: string,
    userId: string,
    adPlacementId: string,
    context: {
      pageUrl: string;
      referrer: string;
      userAgent: string;
      ipAddress: string;
    },
    coordinates: {
      x: number;
      y: number;
    },
    metadata?: any
  ): Promise<Click> {
    const clickData = {
      impressionId,
      auctionId,
      campaignId,
      creativeId,
      userId,
      adPlacementId,
      context,
      coordinates,
      metadata
    };

    const result = await this.clickRepository.create(clickData);

    // Record successful click tracking
    clicksTrackedCounter.add(1, { 
      campaign_id: campaignId,
      creative_id: creativeId,
      ad_placement_id: adPlacementId,
      user_id: userId
    });
    
    // Award coins to the user for the click
    try {
      // Award 5 coins per click as an example
      // In a real system, this might vary based on click quality, campaign, etc.
      const coinsToAward = 5;
      
      await this.coinEarningsService.earnCoins({
        userId,
        amount: coinsToAward,
        reason: 'Ad click',
        sourceType: CoinSourceType.AD_CLICK,
        sourceId: result.id,
        metadata: {
          campaignId,
          creativeId,
          adPlacementId
        }
      });
      
      // Record coins earned metric
      coinsEarnedFromClicksCounter.add(coinsToAward, { 
        campaign_id: campaignId,
        user_id: userId
      });
    } catch (coinError) {
      // If coin awarding fails, we don't want to fail the click tracking,
      // but we should log the error
      console.error('Failed to award coins for click:', coinError);
    }
    
    return result;
  }

  async getClickById(id: string): Promise<Click | null> {
    return this.clickRepository.findById(id);
  }

  async getClicksByImpressionId(impressionId: string): Promise<Click[]> {
    return this.clickRepository.findByImpressionId(impressionId);
  }

  async getClicksByAuctionId(auctionId: string): Promise<Click[]> {
    return this.clickRepository.findByAuctionId(auctionId);
  }

  async getClicksByCampaignId(campaignId: string): Promise<Click[]> {
    return this.clickRepository.findByCampaignId(campaignId);
  }

  async getClicksByCreativeId(creativeId: string): Promise<Click[]> {
    return this.clickRepository.findByCreativeId(creativeId);
  }

  async deleteClick(id: string): Promise<void> {
    return this.clickRepository.delete(id);
  }

  async getClicksCount(since: Date): Promise<number> {
    return this.clickRepository.getClicksCount(since);
  }
}