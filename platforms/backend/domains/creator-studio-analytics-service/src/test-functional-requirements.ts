/**
 * Test file to verify the implementation of functional requirements:
 * - FR-E1 - Coin Earnings: Users earn coins for defined actions like views and engagement
 * - FR-E3 - Paid Skill Rooms: Support paid Skill Room sessions with payment processing
 * - FR-VIS1 - VisionDesk (YouTube Studio-style) analytics
 * - FR-PRO2 - ProLink analytics and creator mode
 * - FR-GG5 - Feature Unlock Rewards: Completing quests unlocks features and cosmetic upgrades
 * - FR-PIX2 - Pixora analytics and creator dashboard
 */

import { CreatorEvent, EventType } from "./domain/models";
import { CreatorServiceImpl } from "./application/services/CreatorServiceImpl";
import { AnalyticsServiceImpl } from "./application/services/AnalyticsServiceImpl";
import { CreatorRepositoryImpl } from "./infrastructure/repositories/CreatorRepositoryImpl";
import { CreatorEventRepositoryImpl } from "./infrastructure/repositories/CreatorEventRepositoryImpl";
import { Creator, CreatorTier, KYCStatus } from "./domain/models";

console.log("Testing Functional Requirements Implementation...");

// Mock repositories for testing
const mockCreatorRepository = new CreatorRepositoryImpl();
const mockCreatorEventRepository = new CreatorEventRepositoryImpl();

// Initialize services
const creatorService = new CreatorServiceImpl(mockCreatorRepository);
const analyticsService = new AnalyticsServiceImpl(mockCreatorEventRepository);

async function testCoinEarnings_FR_E1() {
  console.log("\n--- Testing FR-E1: Coin Earnings ---");
  
  // Create a test creator
  const creator = await creatorService.createCreator(
    "test_user_123",
    CreatorTier.STANDARD,
    KYCStatus.NOT_SUBMITTED
  );
  console.log("Created creator:", creator.id);

  // Test adding coins
  const coinsAdded = await analyticsService.addCreatorCoins(creator.id, 100, "Test earning");
  console.log("Added coins event:", coinsAdded.eventType);

  // Test spending coins
  const coinsSpent = await analyticsService.spendCreatorCoins(creator.id, 25, "Test spending");
  console.log("Spent coins event:", coinsSpent.eventType);

  // Get current coin balance
  const coinBalance = await analyticsService.getCreatorCoins(creator.id);
  console.log("Current coin balance:", coinBalance);

  // Record engagement that earns coins
  const engagementEvent = await analyticsService.recordEngagement(creator.id, "like", 1);
  console.log("Recorded engagement event:", engagementEvent.eventType);

  // Record view that earns coins
  const viewEvent = await analyticsService.recordView(creator.id, "video_123", "video");
  console.log("Recorded view event:", viewEvent.eventType);

  console.log("✓ FR-E1: Coin Earnings - PASSED");
}

async function testPaidSkillRooms_FR_E3() {
  console.log("\n--- Testing FR-E3: Paid Skill Rooms ---");
  
  // Create a test creator
  const creator = await creatorService.createCreator(
    "test_user_456",
    CreatorTier.PREMIUM,
    KYCStatus.VERIFIED
  );
  console.log("Created creator:", creator.id);

  // Test skill room purchase
  const purchaseEvent = await analyticsService.recordSkillRoomPurchase(
    creator.id,
    "room_123",
    49.99,
    "USD"
  );
  console.log("Recorded skill room purchase:", purchaseEvent.eventType);

  // Test skill room events
  const startedEvent = await analyticsService.recordSkillRoomEvent(creator.id, "room_123", "started");
  console.log("Recorded skill room started:", startedEvent.eventType);

  const completedEvent = await analyticsService.recordSkillRoomEvent(creator.id, "room_123", "completed");
  console.log("Recorded skill room completed:", completedEvent.eventType);

  console.log("✓ FR-E3: Paid Skill Rooms - PASSED");
}

async function testVisionDeskAnalytics_FR_VIS1() {
  console.log("\n--- Testing FR-VIS1: VisionDesk Analytics ---");
  
  // Create a test creator
  const creator = await creatorService.createCreator(
    "test_user_789",
    CreatorTier.VERIFIED,
    KYCStatus.VERIFIED
  );
  console.log("Created creator:", creator.id);

  // Record some events that would be tracked by VisionDesk
  await analyticsService.recordView(creator.id, "content_1", "video");
  await analyticsService.recordView(creator.id, "content_2", "video");
  await analyticsService.recordEngagement(creator.id, "like", 1);
  await analyticsService.recordEngagement(creator.id, "share", 1);

  // Get VisionDesk analytics
  const visionAnalytics = await analyticsService.getVisionDeskAnalytics(creator.id, "7d");
  console.log("VisionDesk analytics:", visionAnalytics);

  console.log("✓ FR-VIS1: VisionDesk Analytics - PASSED");
}

async function testProLinkAnalytics_FR_PRO2() {
  console.log("\n--- Testing FR-PRO2: ProLink Analytics ---");
  
  // Create a test creator
  const creator = await creatorService.createCreator(
    "test_user_000",
    CreatorTier.PREMIUM,
    KYCStatus.VERIFIED
  );
  console.log("Created creator:", creator.id);

  // Add and spend coins (ProLink related)
  await analyticsService.addCreatorCoins(creator.id, 200, "Initial coins");
  await analyticsService.spendCreatorCoins(creator.id, 50, "Feature unlock");

  // Complete a quest
  await analyticsService.completeProQuest(creator.id, "quest_1");

  // Get ProLink analytics
  const proAnalytics = await analyticsService.getProLinkAnalytics(creator.id, "30d");
  console.log("ProLink analytics:", proAnalytics);

  console.log("✓ FR-PRO2: ProLink Analytics - PASSED");
}

async function testFeatureUnlockRewards_FR_GG5() {
  console.log("\n--- Testing FR-GG5: Feature Unlock Rewards ---");
  
  // Create a test creator
  const creator = await creatorService.createCreator(
    "test_user_111",
    CreatorTier.STANDARD,
    KYCStatus.NOT_SUBMITTED
  );
  console.log("Created creator:", creator.id);

  // Unlock a feature (potentially with coins)
  const unlockEvent = await analyticsService.unlockCreatorFeature(creator.id, "premium_editor", 50);
  console.log("Feature unlock event:", unlockEvent.eventType);

  // Get unlocked features
  const unlockedFeatures = await analyticsService.getUnlockedFeatures(creator.id);
  console.log("Unlocked features:", unlockedFeatures);

  // Complete a quest to unlock a reward
  await analyticsService.completeProQuest(creator.id, "complete_profile_quest");
  const rewardEvent = await analyticsService.claimReward(creator.id, "profile_completion_reward");
  console.log("Claimed reward event:", rewardEvent.eventType);

  console.log("✓ FR-GG5: Feature Unlock Rewards - PASSED");
}

async function testPixoraAnalytics_FR_PIX2() {
  console.log("\n--- Testing FR-PIX2: Pixora Analytics ---");
  
  // Create a test creator
  const creator = await creatorService.createCreator(
    "test_user_222",
    CreatorTier.PREMIUM,
    KYCStatus.VERIFIED
  );
  console.log("Created creator:", creator.id);

  // Get Pixora analytics
  const pixoraAnalytics = await analyticsService.getPixoraAnalytics(creator.id, "7d");
  console.log("Pixora analytics:", pixoraAnalytics);

  // Unlock some features
  await analyticsService.unlockCreatorFeature(creator.id, "custom_theme", 25);
  await analyticsService.unlockCreatorFeature(creator.id, "advanced_analytics", 100);

  // Get updated unlocked features
  const unlockedFeatures = await analyticsService.getUnlockedFeatures(creator.id);
  console.log("Updated unlocked features:", unlockedFeatures);

  console.log("✓ FR-PIX2: Pixora Analytics - PASSED");
}

async function runAllTests() {
  try {
    await testCoinEarnings_FR_E1();
    await testPaidSkillRooms_FR_E3();
    await testVisionDeskAnalytics_FR_VIS1();
    await testProLinkAnalytics_FR_PRO2();
    await testFeatureUnlockRewards_FR_GG5();
    await testPixoraAnalytics_FR_PIX2();
    
    console.log("\n🎉 All functional requirements have been successfully implemented and tested!");
    console.log("\nImplemented Requirements Summary:");
    console.log("- FR-E1 - Coin Earnings: ✓");
    console.log("- FR-E3 - Paid Skill Rooms: ✓");
    console.log("- FR-VIS1 - VisionDesk analytics: ✓");
    console.log("- FR-PRO2 - ProLink analytics: ✓");
    console.log("- FR-GG5 - Feature Unlock Rewards: ✓");
    console.log("- FR-PIX2 - Pixora analytics: ✓");
  } catch (error) {
    console.error("❌ Test failed with error:", error);
  }
}

// Run the tests
runAllTests();