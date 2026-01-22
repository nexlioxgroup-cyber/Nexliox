export interface IntegrationService {
  /**
   * Checks if a user has granted location permission
   * 
   * @param userId - The user ID to check permissions for
   * @returns True if location permission is granted, false otherwise
   */
  checkLocationPermission(userId: string): Promise<boolean>;
  
  /**
   * Gets user's location privacy settings
   * 
   * @param userId - The user ID to get settings for
   * @returns Location privacy settings
   */
  getUserLocationPrivacySettings(userId: string): Promise<LocationPrivacySettings>;
  
  /**
   * Gets community events for a specific location
   * 
   * @param latitude - The center latitude
   * @param longitude - The center longitude
   * @param radiusInKm - The radius in kilometers
   * @returns Array of community events
   */
  getCommunityEventsByLocation(latitude: number, longitude: number, radiusInKm: number): Promise<CommunityEvent[]>;
  
  /**
   * Sends a notification to a user
   * 
   * @param userId - The user ID to send notification to
   * @param notification - The notification details
   * @returns True if notification was sent successfully
   */
  sendNotification(userId: string, notification: NotificationRequest): Promise<boolean>;
  
  /**
   * Gets user's notification preferences
   * 
   * @param userId - The user ID to get preferences for
   * @returns Notification preferences
   */
  getUserNotificationPreferences(userId: string): Promise<NotificationPreferences>;
}

export interface LocationPrivacySettings {
  allowLocationSharing: boolean;
  allowNearbyEventDiscovery: boolean;
  allowLocationBasedNotifications: boolean;
  allowCommunityEventDiscovery: boolean;
  visibilityRadiusKm: number; // How far the user allows their location to be shared
}

export interface CommunityEvent {
  id: string;
  title: string;
  description: string;
  startTime: Date;
  endTime: Date;
  location: string;
  latitude: number;
  longitude: number;
  tags: string[];
  organizerId: string;
  organizerName: string;
  maxAttendees: number;
  currentAttendees: number;
}

export interface NotificationRequest {
  title: string;
  message: string;
  type: 'event_reminder' | 'location_alert' | 'community_update' | 'surprise_event' | 'trend_alert';
  data?: Record<string, any>;
}

export interface NotificationPreferences {
  allowEventReminders: boolean;
  allowLocationAlerts: boolean;
  allowCommunityUpdates: boolean;
  allowSurpriseEventNotifications: boolean;
  allowTrendAlerts: boolean;
  preferredNotificationChannels: ('email' | 'push' | 'sms')[];
}