import { BudgetPacingServiceImpl } from './BudgetPacingServiceImpl';
import { Campaign, CampaignStatus, CampaignType, BillingType, PacingStrategy } from '../../domain/models/Campaign';

describe('BudgetPacingServiceImpl', () => {
  let budgetPacingService: BudgetPacingServiceImpl;
  
  beforeEach(() => {
    budgetPacingService = new BudgetPacingServiceImpl();
  });
  
  describe('getRemainingBudget', () => {
    it('should return correct remaining budget when budget is not exceeded', () => {
      const campaign: Campaign = {
        id: 'test-campaign-id',
        advertiserId: 'test-advertiser-id',
        name: 'Test Campaign',
        type: CampaignType.DISPLAY,
        status: CampaignStatus.ACTIVE,
        budget: 1000,
        budgetSpent: 300,
        billingType: BillingType.CPM,
        bidAmount: 5.0,
        startDate: new Date(),
        endDate: new Date(Date.now() + 86400000), // 1 day from now
        targeting: {},
        creatives: [],
        pacingStrategy: PacingStrategy.EVENLY,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      const remainingBudget = budgetPacingService.getRemainingBudget(campaign);
      expect(remainingBudget).toBe(700);
    });
    
    it('should return 0 when budget is exceeded', () => {
      const campaign: Campaign = {
        id: 'test-campaign-id',
        advertiserId: 'test-advertiser-id',
        name: 'Test Campaign',
        type: CampaignType.DISPLAY,
        status: CampaignStatus.ACTIVE,
        budget: 1000,
        budgetSpent: 1200,
        billingType: BillingType.CPM,
        bidAmount: 5.0,
        startDate: new Date(),
        endDate: new Date(Date.now() + 86400000), // 1 day from now
        targeting: {},
        creatives: [],
        pacingStrategy: PacingStrategy.EVENLY,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      const remainingBudget = budgetPacingService.getRemainingBudget(campaign);
      expect(remainingBudget).toBe(0);
    });
  });
  
  describe('getRemainingTimeInHours', () => {
    it('should return correct remaining time for active campaign', () => {
      const now = new Date();
      const campaign: Campaign = {
        id: 'test-campaign-id',
        advertiserId: 'test-advertiser-id',
        name: 'Test Campaign',
        type: CampaignType.DISPLAY,
        status: CampaignStatus.ACTIVE,
        budget: 1000,
        budgetSpent: 300,
        billingType: BillingType.CPM,
        bidAmount: 5.0,
        startDate: new Date(now.getTime() - 86400000), // 1 day ago
        endDate: new Date(now.getTime() + 86400000), // 1 day from now
        targeting: {},
        creatives: [],
        pacingStrategy: PacingStrategy.EVENLY,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      const remainingTime = budgetPacingService.getRemainingTimeInHours(campaign);
      expect(remainingTime).toBeCloseTo(24, 1); // Approximately 24 hours
    });
    
    it('should return 0 when campaign has ended', () => {
      const campaign: Campaign = {
        id: 'test-campaign-id',
        advertiserId: 'test-advertiser-id',
        name: 'Test Campaign',
        type: CampaignType.DISPLAY,
        status: CampaignStatus.ACTIVE,
        budget: 1000,
        budgetSpent: 300,
        billingType: BillingType.CPM,
        bidAmount: 5.0,
        startDate: new Date(Date.now() - 86400000), // 1 day ago
        endDate: new Date(Date.now() - 3600000), // 1 hour ago
        targeting: {},
        creatives: [],
        pacingStrategy: PacingStrategy.EVENLY,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      const remainingTime = budgetPacingService.getRemainingTimeInHours(campaign);
      expect(remainingTime).toBe(0);
    });
    
    it('should return correct time when campaign has not started yet', () => {
      const now = new Date();
      const campaign: Campaign = {
        id: 'test-campaign-id',
        advertiserId: 'test-advertiser-id',
        name: 'Test Campaign',
        type: CampaignType.DISPLAY,
        status: CampaignStatus.ACTIVE,
        budget: 1000,
        budgetSpent: 300,
        billingType: BillingType.CPM,
        bidAmount: 5.0,
        startDate: new Date(now.getTime() + 3600000), // 1 hour from now
        endDate: new Date(now.getTime() + 86400000), // 1 day from now (23 hours after start)
        targeting: {},
        creatives: [],
        pacingStrategy: PacingStrategy.EVENLY,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      const remainingTime = budgetPacingService.getRemainingTimeInHours(campaign);
      expect(remainingTime).toBeCloseTo(1, 1); // Approximately 1 hour until start
    });
  });
  
  describe('calculateTargetSpendRate', () => {
    it('should calculate correct target spend rate for evenly paced campaign', () => {
      const campaign: Campaign = {
        id: 'test-campaign-id',
        advertiserId: 'test-advertiser-id',
        name: 'Test Campaign',
        type: CampaignType.DISPLAY,
        status: CampaignStatus.ACTIVE,
        budget: 1000,
        budgetSpent: 200,
        billingType: BillingType.CPM,
        bidAmount: 5.0,
        startDate: new Date(Date.now() - 86400000), // 1 day ago
        endDate: new Date(Date.now() + 86400000), // 1 day from now
        targeting: {},
        creatives: [],
        pacingStrategy: PacingStrategy.EVENLY,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      const targetSpendRate = budgetPacingService.calculateTargetSpendRate(campaign);
      // Remaining budget: 800, Remaining time: 24 hours
      // Target spend rate: 800 / 24 = 33.33
      expect(targetSpendRate).toBeCloseTo(33.33, 1);
    });
    
    it('should calculate correct target spend rate for frontloaded campaign', () => {
      const campaign: Campaign = {
        id: 'test-campaign-id',
        advertiserId: 'test-advertiser-id',
        name: 'Test Campaign',
        type: CampaignType.DISPLAY,
        status: CampaignStatus.ACTIVE,
        budget: 1000,
        budgetSpent: 200,
        billingType: BillingType.CPM,
        bidAmount: 5.0,
        startDate: new Date(Date.now() - 86400000), // 1 day ago
        endDate: new Date(Date.now() + 86400000), // 1 day from now
        targeting: {},
        creatives: [],
        pacingStrategy: PacingStrategy.FRONTLOADED,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      const targetSpendRate = budgetPacingService.calculateTargetSpendRate(campaign);
      // Remaining budget: 800, Remaining time: 24 hours
      // Base target spend rate: 800 / 24 = 33.33
      // Frontloaded modifier: 33.33 * 1.2 = 40.0
      expect(targetSpendRate).toBeCloseTo(40.0, 1);
    });
    
    it('should not exceed remaining budget', () => {
      const campaign: Campaign = {
        id: 'test-campaign-id',
        advertiserId: 'test-advertiser-id',
        name: 'Test Campaign',
        type: CampaignType.DISPLAY,
        status: CampaignStatus.ACTIVE,
        budget: 1000,
        budgetSpent: 950,
        billingType: BillingType.CPM,
        bidAmount: 5.0,
        startDate: new Date(Date.now() - 86400000), // 1 day ago
        endDate: new Date(Date.now() + 3600000), // 1 hour from now
        targeting: {},
        creatives: [],
        pacingStrategy: PacingStrategy.EVENLY,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      const targetSpendRate = budgetPacingService.calculateTargetSpendRate(campaign);
      // Remaining budget: 50, Remaining time: 1 hour
      // Target spend rate: 50 / 1 = 50, but should not exceed remaining budget of 50
      expect(targetSpendRate).toBe(50);
    });
  });
  
  describe('calculateBidCap', () => {
    it('should return campaign bid amount for CPM campaign when within budget', () => {
      const campaign: Campaign = {
        id: 'test-campaign-id',
        advertiserId: 'test-advertiser-id',
        name: 'Test Campaign',
        type: CampaignType.DISPLAY,
        status: CampaignStatus.ACTIVE,
        budget: 1000,
        budgetSpent: 200,
        billingType: BillingType.CPM,
        bidAmount: 5.0,
        startDate: new Date(Date.now() - 86400000), // 1 day ago
        endDate: new Date(Date.now() + 86400000), // 1 day from now
        targeting: {},
        creatives: [],
        pacingStrategy: PacingStrategy.EVENLY,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      const bidCap = budgetPacingService.calculateBidCap(campaign);
      expect(bidCap).toBe(5.0);
    });
    
    it('should return minimum bid amount when no budget remaining', () => {
      const campaign: Campaign = {
        id: 'test-campaign-id',
        advertiserId: 'test-advertiser-id',
        name: 'Test Campaign',
        type: CampaignType.DISPLAY,
        status: CampaignStatus.ACTIVE,
        budget: 1000,
        budgetSpent: 1000,
        billingType: BillingType.CPM,
        bidAmount: 5.0,
        startDate: new Date(Date.now() - 86400000), // 1 day ago
        endDate: new Date(Date.now() + 86400000), // 1 day from now
        targeting: {},
        creatives: [],
        pacingStrategy: PacingStrategy.EVENLY,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      const bidCap = budgetPacingService.calculateBidCap(campaign);
      expect(bidCap).toBe(0.01);
    });
  });
  
  describe('shouldPauseCampaign', () => {
    it('should return true when no budget remaining', () => {
      const campaign: Campaign = {
        id: 'test-campaign-id',
        advertiserId: 'test-advertiser-id',
        name: 'Test Campaign',
        type: CampaignType.DISPLAY,
        status: CampaignStatus.ACTIVE,
        budget: 1000,
        budgetSpent: 1000,
        billingType: BillingType.CPM,
        bidAmount: 5.0,
        startDate: new Date(Date.now() - 86400000), // 1 day ago
        endDate: new Date(Date.now() + 86400000), // 1 day from now
        targeting: {},
        creatives: [],
        pacingStrategy: PacingStrategy.EVENLY,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      const shouldPause = budgetPacingService.shouldPauseCampaign(campaign);
      expect(shouldPause).toBe(true);
    });
    
    it('should return true when campaign has ended', () => {
      const campaign: Campaign = {
        id: 'test-campaign-id',
        advertiserId: 'test-advertiser-id',
        name: 'Test Campaign',
        type: CampaignType.DISPLAY,
        status: CampaignStatus.ACTIVE,
        budget: 1000,
        budgetSpent: 200,
        billingType: BillingType.CPM,
        bidAmount: 5.0,
        startDate: new Date(Date.now() - 86400000), // 1 day ago
        endDate: new Date(Date.now() - 3600000), // 1 hour ago
        targeting: {},
        creatives: [],
        pacingStrategy: PacingStrategy.EVENLY,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      const shouldPause = budgetPacingService.shouldPauseCampaign(campaign);
      expect(shouldPause).toBe(true);
    });
    
    it('should return true when campaign has not started yet', () => {
      const campaign: Campaign = {
        id: 'test-campaign-id',
        advertiserId: 'test-advertiser-id',
        name: 'Test Campaign',
        type: CampaignType.DISPLAY,
        status: CampaignStatus.ACTIVE,
        budget: 1000,
        budgetSpent: 200,
        billingType: BillingType.CPM,
        bidAmount: 5.0,
        startDate: new Date(Date.now() + 3600000), // 1 hour from now
        endDate: new Date(Date.now() + 86400000), // 1 day from now
        targeting: {},
        creatives: [],
        pacingStrategy: PacingStrategy.EVENLY,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      const shouldPause = budgetPacingService.shouldPauseCampaign(campaign);
      expect(shouldPause).toBe(true);
    });
    
    it('should return false when campaign is active and within budget', () => {
      const campaign: Campaign = {
        id: 'test-campaign-id',
        advertiserId: 'test-advertiser-id',
        name: 'Test Campaign',
        type: CampaignType.DISPLAY,
        status: CampaignStatus.ACTIVE,
        budget: 1000,
        budgetSpent: 200,
        billingType: BillingType.CPM,
        bidAmount: 5.0,
        startDate: new Date(Date.now() - 86400000), // 1 day ago
        endDate: new Date(Date.now() + 86400000), // 1 day from now
        targeting: {},
        creatives: [],
        pacingStrategy: PacingStrategy.EVENLY,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      const shouldPause = budgetPacingService.shouldPauseCampaign(campaign);
      expect(shouldPause).toBe(false);
    });
  });
});