import { ViewabilityService } from './ViewabilityService';
import { Impression } from '../../domain/models/Impression';
import { AdPlacement } from '../../domain/models/AdPlacement';

export class ViewabilityServiceImpl implements ViewabilityService {
  private readonly VIEWABILITY_THRESHOLD = 0.5;
  private readonly MIN_TIME_IN_VIEW = 1; // seconds

  calculateViewabilityScore(impressionData: Impression, adPlacement: AdPlacement): number {
    // Based on IAB standards, viewability is determined by:
    // 1. At least 50% of the ad is visible
    // 2. The ad is visible for at least 1 second (display ads)

    // Calculate the visible area of the ad
    const visibleWidth = Math.min(impressionData.viewportWidth, adPlacement.width);
    const visibleHeight = Math.min(impressionData.viewportHeight, adPlacement.height);
    
    // Calculate the percentage of the ad that is visible
    const visibleArea = visibleWidth * visibleHeight;
    const totalArea = adPlacement.width * adPlacement.height;
    
    if (totalArea === 0) {
      return 0;
    }
    
    const visibilityPercentage = visibleArea / totalArea;
    
    // Ensure the ad is within reasonable bounds
    if (visibilityPercentage > 1) {
      return 1;
    }
    
    return visibilityPercentage;
  }

  isViewable(impressionData: Impression, adPlacement: AdPlacement): boolean {
    const viewabilityScore = this.calculateViewabilityScore(impressionData, adPlacement);
    return viewabilityScore >= this.VIEWABILITY_THRESHOLD;
  }

  getTimeInView(impressionData: Impression): number {
    // Return the time the ad was in view
    return impressionData.timeInView || 0;
  }

  isValidForBilling(impressionData: Impression, adPlacement: AdPlacement): boolean {
    // For billing, we need both viewability and time in view requirements
    const isViewable = this.isViewable(impressionData, adPlacement);
    const timeInView = this.getTimeInView(impressionData);
    
    return isViewable && timeInView >= this.MIN_TIME_IN_VIEW;
  }
}