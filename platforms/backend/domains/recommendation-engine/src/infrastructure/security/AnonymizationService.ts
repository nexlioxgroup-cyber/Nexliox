// Anonymization Service for Recommendation Engine

export class AnonymizationService {
  /**
   * Anonymize sensitive user data for analytics and logging
   * @param data The data to anonymize
   * @returns Anonymized data
   */
  anonymizeUserData(data: Record<string, any>): Record<string, any> {
    const anonymizedData = { ...data };
    
    // Anonymize user ID
    if (anonymizedData.userId) {
      anonymizedData.userId = this.hashUserId(anonymizedData.userId);
    }
    
    // Anonymize user preferences
    if (anonymizedData.userPreferences) {
      anonymizedData.userPreferences = anonymizedData.userPreferences.map((pref: any) => ({
        ...pref,
        // Keep category but anonymize specific preference values
        preferenceValue: pref.preferenceValue ? this.hashPreferenceValue(pref.preferenceValue) : pref.preferenceValue
      }));
    }
    
    // Remove any other potentially sensitive fields
    delete anonymizedData.email;
    delete anonymizedData.phoneNumber;
    delete anonymizedData.address;
    delete anonymizedData.personalInfo;
    
    return anonymizedData;
  }

  /**
   * Aggregate user data for analytics while preserving privacy
   * @param userDataList List of user data to aggregate
   * @returns Aggregated data
   */
  aggregateUserData(userDataList: Record<string, any>[]): Record<string, any> {
    const aggregatedData: Record<string, any> = {
      totalUsers: userDataList.length,
      categoryPreferences: {} as Record<string, number>,
      averageEngagementScore: 0,
      recommendationCounts: {} as Record<string, number>
    };
    
    let totalEngagementScore = 0;
    
    for (const userData of userDataList) {
      // Aggregate category preferences
      if (userData.userPreferences) {
        for (const pref of userData.userPreferences) {
          if (pref.category) {
            aggregatedData.categoryPreferences[pref.category] = 
              (aggregatedData.categoryPreferences[pref.category] || 0) + 1;
          }
        }
      }
      
      // Aggregate engagement scores
      if (userData.engagementScore) {
        totalEngagementScore += userData.engagementScore;
      }
      
      // Aggregate recommendation counts
      if (userData.recommendations) {
        for (const rec of userData.recommendations) {
          if (rec.category) {
            aggregatedData.recommendationCounts[rec.category] = 
              (aggregatedData.recommendationCounts[rec.category] || 0) + 1;
          }
        }
      }
    }
    
    // Calculate averages
    aggregatedData.averageEngagementScore = userDataList.length > 0 
      ? totalEngagementScore / userDataList.length 
      : 0;
    
    return aggregatedData;
  }

  /**
   * Hash user ID for anonymization
   * @param userId The user ID to hash
   * @returns Hashed user ID
   */
  private hashUserId(userId: string): string {
    // In a real implementation, this would use a proper hashing algorithm
    // For now, we'll use a simple placeholder
    return `hashed_${userId.substring(0, 8)}`;
  }

  /**
   * Hash preference value for anonymization
   * @param preferenceValue The preference value to hash
   * @returns Hashed preference value
   */
  private hashPreferenceValue(preferenceValue: string): string {
    // In a real implementation, this would use a proper hashing algorithm
    // For now, we'll use a simple placeholder
    return `hashed_${preferenceValue.substring(0, 8)}`;
  }
}