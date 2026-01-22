import { CreatorServiceImpl } from '../../src/application/services/CreatorServiceImpl';
import { CreatorTier } from '../../src/domain/models';

describe('CreatorService', () => {
  let creatorService: CreatorServiceImpl;

  beforeEach(() => {
    creatorService = new CreatorServiceImpl();
  });

  describe('getCreatorTier', () => {
    it('should return STANDARD tier by default', async () => {
      const tier = await creatorService.getCreatorTier('user123');
      expect(tier).toBe(CreatorTier.STANDARD);
    });

    it('should return PREMIUM tier for premium users', async () => {
      // Set environment variable for testing
      process.env.NEXLIOX_PREMIUM_CREATORS = 'premiumUser123,premiumUser456';
      
      const tier = await creatorService.getCreatorTier('premiumUser123');
      expect(tier).toBe(CreatorTier.PREMIUM);
      
      // Clean up
      delete process.env.NEXLIOX_PREMIUM_CREATORS;
    });

    it('should return VERIFIED tier for verified users', async () => {
      // Set environment variable for testing
      process.env.NEXLIOX_VERIFIED_CREATORS = 'verifiedUser123,verifiedUser456';
      
      const tier = await creatorService.getCreatorTier('verifiedUser123');
      expect(tier).toBe(CreatorTier.VERIFIED);
      
      // Clean up
      delete process.env.NEXLIOX_VERIFIED_CREATORS;
    });

    it('should prioritize VERIFIED over PREMIUM tier', async () => {
      // Set environment variables for testing
      process.env.NEXLIOX_PREMIUM_CREATORS = 'user123,user456';
      process.env.NEXLIOX_VERIFIED_CREATORS = 'user123,user789';
      
      const tier = await creatorService.getCreatorTier('user123');
      expect(tier).toBe(CreatorTier.VERIFIED);
      
      // Clean up
      delete process.env.NEXLIOX_PREMIUM_CREATORS;
      delete process.env.NEXLIOX_VERIFIED_CREATORS;
    });
  });
});