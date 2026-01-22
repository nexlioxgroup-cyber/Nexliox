import { ViewabilityServiceImpl } from './ViewabilityServiceImpl';
import { Impression } from '../../domain/models/Impression';
import { AdPlacement, PlacementType } from '../../domain/models/AdPlacement';

describe('ViewabilityServiceImpl', () => {
  let viewabilityService: ViewabilityServiceImpl;
  
  beforeEach(() => {
    viewabilityService = new ViewabilityServiceImpl();
  });
  
  describe('calculateViewabilityScore', () => {
    it('should calculate correct viewability score when ad is fully visible', () => {
      const impression: Impression = {
        id: 'test-impression-id',
        auctionId: 'test-auction-id',
        campaignId: 'test-campaign-id',
        creativeId: 'test-creative-id',
        userId: 'test-user-id',
        adPlacementId: 'test-adplacement-id',
        timestamp: new Date(),
        viewabilityScore: 1.0,
        timeInView: 5,
        viewportWidth: 1920,
        viewportHeight: 1080,
        screenWidth: 1920,
        screenHeight: 1080,
        context: {
          pageUrl: 'https://example.com',
          referrer: 'https://google.com',
          userAgent: 'Mozilla/5.0',
          ipAddress: '127.0.0.1'
        },
        metadata: {}
      };
      
      const adPlacement: AdPlacement = {
        id: 'test-adplacement-id',
        name: 'Test Placement',
        type: PlacementType.BANNER,
        width: 300,
        height: 250,
        minCpm: 2.5,
        floorPrice: 0.5,
        isOptInRequired: false,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      const score = viewabilityService.calculateViewabilityScore(impression, adPlacement);
      expect(score).toBe(1.0);
    });
    
    it('should calculate correct viewability score when ad is partially visible', () => {
      const impression: Impression = {
        id: 'test-impression-id',
        auctionId: 'test-auction-id',
        campaignId: 'test-campaign-id',
        creativeId: 'test-creative-id',
        userId: 'test-user-id',
        adPlacementId: 'test-adplacement-id',
        timestamp: new Date(),
        viewabilityScore: 0.5,
        timeInView: 3,
        viewportWidth: 150, // Smaller than ad width
        viewportHeight: 200, // Smaller than ad height
        screenWidth: 1920,
        screenHeight: 1080,
        context: {
          pageUrl: 'https://example.com',
          referrer: 'https://google.com',
          userAgent: 'Mozilla/5.0',
          ipAddress: '127.0.0.1'
        },
        metadata: {}
      };
      
      const adPlacement: AdPlacement = {
        id: 'test-adplacement-id',
        name: 'Test Placement',
        type: PlacementType.BANNER,
        width: 300,
        height: 250,
        minCpm: 2.5,
        floorPrice: 0.5,
        isOptInRequired: false,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      const score = viewabilityService.calculateViewabilityScore(impression, adPlacement);
      // (150 * 200) / (300 * 250) = 30000 / 75000 = 0.4
      expect(score).toBe(0.4);
    });
    
    it('should return 0 when ad placement area is 0', () => {
      const impression: Impression = {
        id: 'test-impression-id',
        auctionId: 'test-auction-id',
        campaignId: 'test-campaign-id',
        creativeId: 'test-creative-id',
        userId: 'test-user-id',
        adPlacementId: 'test-adplacement-id',
        timestamp: new Date(),
        viewabilityScore: 0,
        timeInView: 0,
        viewportWidth: 1920,
        viewportHeight: 1080,
        screenWidth: 1920,
        screenHeight: 1080,
        context: {
          pageUrl: 'https://example.com',
          referrer: 'https://google.com',
          userAgent: 'Mozilla/5.0',
          ipAddress: '127.0.0.1'
        },
        metadata: {}
      };
      
      const adPlacement: AdPlacement = {
        id: 'test-adplacement-id',
        name: 'Test Placement',
        type: PlacementType.BANNER,
        width: 0, // Zero width
        height: 250,
        minCpm: 2.5,
        floorPrice: 0.5,
        isOptInRequired: false,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      const score = viewabilityService.calculateViewabilityScore(impression, adPlacement);
      expect(score).toBe(0);
    });
  });
  
  describe('isViewable', () => {
    it('should return true when viewability score is above threshold', () => {
      const impression: Impression = {
        id: 'test-impression-id',
        auctionId: 'test-auction-id',
        campaignId: 'test-campaign-id',
        creativeId: 'test-creative-id',
        userId: 'test-user-id',
        adPlacementId: 'test-adplacement-id',
        timestamp: new Date(),
        viewabilityScore: 0.6,
        timeInView: 5,
        viewportWidth: 1920,
        viewportHeight: 1080,
        screenWidth: 1920,
        screenHeight: 1080,
        context: {
          pageUrl: 'https://example.com',
          referrer: 'https://google.com',
          userAgent: 'Mozilla/5.0',
          ipAddress: '127.0.0.1'
        },
        metadata: {}
      };
      
      const adPlacement: AdPlacement = {
        id: 'test-adplacement-id',
        name: 'Test Placement',
        type: PlacementType.BANNER,
        width: 300,
        height: 250,
        minCpm: 2.5,
        floorPrice: 0.5,
        isOptInRequired: false,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      const isViewable = viewabilityService.isViewable(impression, adPlacement);
      expect(isViewable).toBe(true);
    });
    
    it('should return false when viewability score is below threshold', () => {
      const impression: Impression = {
        id: 'test-impression-id',
        auctionId: 'test-auction-id',
        campaignId: 'test-campaign-id',
        creativeId: 'test-creative-id',
        userId: 'test-user-id',
        adPlacementId: 'test-adplacement-id',
        timestamp: new Date(),
        viewabilityScore: 0.3,
        timeInView: 5,
        viewportWidth: 100,
        viewportHeight: 100,
        screenWidth: 1920,
        screenHeight: 1080,
        context: {
          pageUrl: 'https://example.com',
          referrer: 'https://google.com',
          userAgent: 'Mozilla/5.0',
          ipAddress: '127.0.0.1'
        },
        metadata: {}
      };
      
      const adPlacement: AdPlacement = {
        id: 'test-adplacement-id',
        name: 'Test Placement',
        type: PlacementType.BANNER,
        width: 300,
        height: 250,
        minCpm: 2.5,
        floorPrice: 0.5,
        isOptInRequired: false,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      const isViewable = viewabilityService.isViewable(impression, adPlacement);
      expect(isViewable).toBe(false);
    });
  });
  
  describe('isValidForBilling', () => {
    it('should return true when impression is viewable and time in view is sufficient', () => {
      const impression: Impression = {
        id: 'test-impression-id',
        auctionId: 'test-auction-id',
        campaignId: 'test-campaign-id',
        creativeId: 'test-creative-id',
        userId: 'test-user-id',
        adPlacementId: 'test-adplacement-id',
        timestamp: new Date(),
        viewabilityScore: 0.6,
        timeInView: 2, // Above minimum time in view
        viewportWidth: 1920,
        viewportHeight: 1080,
        screenWidth: 1920,
        screenHeight: 1080,
        context: {
          pageUrl: 'https://example.com',
          referrer: 'https://google.com',
          userAgent: 'Mozilla/5.0',
          ipAddress: '127.0.0.1'
        },
        metadata: {}
      };
      
      const adPlacement: AdPlacement = {
        id: 'test-adplacement-id',
        name: 'Test Placement',
        type: PlacementType.BANNER,
        width: 300,
        height: 250,
        minCpm: 2.5,
        floorPrice: 0.5,
        isOptInRequired: false,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      const isValid = viewabilityService.isValidForBilling(impression, adPlacement);
      expect(isValid).toBe(true);
    });
    
    it('should return false when impression is not viewable', () => {
      const impression: Impression = {
        id: 'test-impression-id',
        auctionId: 'test-auction-id',
        campaignId: 'test-campaign-id',
        creativeId: 'test-creative-id',
        userId: 'test-user-id',
        adPlacementId: 'test-adplacement-id',
        timestamp: new Date(),
        viewabilityScore: 0.3, // Below threshold
        timeInView: 2,
        viewportWidth: 100,
        viewportHeight: 100,
        screenWidth: 1920,
        screenHeight: 1080,
        context: {
          pageUrl: 'https://example.com',
          referrer: 'https://google.com',
          userAgent: 'Mozilla/5.0',
          ipAddress: '127.0.0.1'
        },
        metadata: {}
      };
      
      const adPlacement: AdPlacement = {
        id: 'test-adplacement-id',
        name: 'Test Placement',
        type: PlacementType.BANNER,
        width: 300,
        height: 250,
        minCpm: 2.5,
        floorPrice: 0.5,
        isOptInRequired: false,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      const isValid = viewabilityService.isValidForBilling(impression, adPlacement);
      expect(isValid).toBe(false);
    });
    
    it('should return false when time in view is insufficient', () => {
      const impression: Impression = {
        id: 'test-impression-id',
        auctionId: 'test-auction-id',
        campaignId: 'test-campaign-id',
        creativeId: 'test-creative-id',
        userId: 'test-user-id',
        adPlacementId: 'test-adplacement-id',
        timestamp: new Date(),
        viewabilityScore: 0.6,
        timeInView: 0.5, // Below minimum time in view
        viewportWidth: 1920,
        viewportHeight: 1080,
        screenWidth: 1920,
        screenHeight: 1080,
        context: {
          pageUrl: 'https://example.com',
          referrer: 'https://google.com',
          userAgent: 'Mozilla/5.0',
          ipAddress: '127.0.0.1'
        },
        metadata: {}
      };
      
      const adPlacement: AdPlacement = {
        id: 'test-adplacement-id',
        name: 'Test Placement',
        type: PlacementType.BANNER,
        width: 300,
        height: 250,
        minCpm: 2.5,
        floorPrice: 0.5,
        isOptInRequired: false,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      const isValid = viewabilityService.isValidForBilling(impression, adPlacement);
      expect(isValid).toBe(false);
    });
  });
});