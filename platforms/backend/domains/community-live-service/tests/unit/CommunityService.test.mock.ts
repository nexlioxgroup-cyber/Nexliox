// Mock UserProfile Service Client
class MockUserProfileServiceClient {
  baseUrl: string = "http://localhost:8081";
  apiKey: string = "test-key";

  async getUserProfile(userId: string) {
    // Return a mock profile with KYC level 2 and payout info for testing premium communities
    return {
      id: userId,
      kycLevel: 2,
      payoutInfoRef: "payout-info-ref",
      email: "test@example.com",
      displayName: "Test User",
    };
  }

  async isUserKYC2Verified(userId: string) {
    return true;
  }

  async getUserEmail(userId: string) {
    return "test@example.com";
  }

  async getUserDisplayName(userId: string) {
    return "Test User";
  }
}