import { Notification, NotificationType, NotificationStatus } from '../../domain/models/Notification';
import { NotificationService } from '../../application/services/NotificationService';

export class DigestService {
  private digestBuckets: Map<string, Notification[]> = new Map();
  private userNotificationCounts: Map<string, { count: number; lastReset: Date }> = new Map();

  constructor(private notificationService: NotificationService) {}

  /**
   * Process notifications and potentially group them into digests
   * @param notifications The notifications to process
   * @returns Processed notifications (either original or aggregated)
   */
  async processNotifications(notifications: Notification[]): Promise<Notification[]> {
    const processed: Notification[] = [];
    
    // Group notifications by user and type
    const groupedNotifications = this.groupNotificationsByUserAndType(notifications);
    
    // Process each group
    const groupedEntries = Array.from(groupedNotifications.entries());
    for (let i = 0; i < groupedEntries.length; i++) {
      const [groupingKey, group] = groupedEntries[i];
      // Check if we should use digest mode for this user/type combination
      const [userId, type] = groupingKey.split('|');
      const useDigest = await this.shouldUseDigestMode(userId, type as NotificationType);
      
      if (useDigest) {
        // Create a digest notification
        const digestNotification = await this.createDigestNotification(group, userId, type as NotificationType);
        processed.push(digestNotification);
      } else {
        // Process notifications normally with potential aggregation
        const aggregated = this.aggregateSimilarNotifications(group);
        processed.push(...aggregated);
      }
    }
    
    return processed;
  }

  /**
   * Add a notification to the digest bucket for potential future aggregation
   * @param userId The user ID
   * @param notification The notification to add
   */
  async addToDigest(userId: string, notification: Notification): Promise<void> {
    const key = `digest:${userId}:${notification.type}`;
    
    if (!this.digestBuckets.has(key)) {
      this.digestBuckets.set(key, []);
    }
    
    this.digestBuckets.get(key)!.push(notification);
    
    // Update user notification count
    this.updateUserNotificationCount(userId);
    
    // Clean up old notifications (older than 24 hours)
    const bucket = this.digestBuckets.get(key)!;
    const cutoff = Date.now() - (24 * 60 * 60 * 1000); // 24 hours
    
    const filtered = bucket.filter(n => n.createdAt.getTime() > cutoff);
    this.digestBuckets.set(key, filtered);
  }

  /**
   * Group notifications by user ID and notification type
   * @param notifications The notifications to group
   * @returns A map of grouping keys to notification arrays
   */
  private groupNotificationsByUserAndType(notifications: Notification[]): Map<string, Notification[]> {
    const grouped = new Map<string, Notification[]>();
    
    for (let i = 0; i < notifications.length; i++) {
      const notification = notifications[i];
      const key = `${notification.userId}|${notification.type}`;
      
      if (!grouped.has(key)) {
        grouped.set(key, []);
      }
      
      grouped.get(key)!.push(notification);
    }
    
    return grouped;
  }

  /**
   * Aggregate similar notifications to reduce notification fatigue
   * @param notifications The notifications to potentially aggregate
   * @returns Aggregated or original notifications
   */
  private aggregateSimilarNotifications(notifications: Notification[]): Notification[] {
    if (notifications.length <= 1) {
      return notifications;
    }
    
    // Group notifications by similarity patterns
    const groupedNotifications = this.groupBySimilarity(notifications);
    
    // Create aggregated notifications
    const aggregated: Notification[] = [];
    
    const groupedEntries = Array.from(groupedNotifications.entries());
    for (let i = 0; i < groupedEntries.length; i++) {
      const [groupingKey, group] = groupedEntries[i];
      if (group.length === 1) {
        // Single notification, no aggregation needed
        aggregated.push(group[0]);
      } else {
        // Multiple similar notifications, create an aggregated one
        const aggregatedNotification = this.createAggregatedNotification(group, groupingKey);
        aggregated.push(aggregatedNotification);
      }
    }
    
    return aggregated;
  }

  /**
   * Group notifications by similarity patterns
   * @param notifications The notifications to group
   * @returns A map of grouping keys to notification arrays
   */
  private groupBySimilarity(notifications: Notification[]): Map<string, Notification[]> {
    const grouped = new Map<string, Notification[]>();
    
    for (let i = 0; i < notifications.length; i++) {
      const notification = notifications[i];
      const groupingKey = this.createGroupingKey(notification);
      
      if (!grouped.has(groupingKey)) {
        grouped.set(groupingKey, []);
      }
      
      grouped.get(groupingKey)!.push(notification);
    }
    
    return grouped;
  }

  /**
   * Create a grouping key for notifications based on their characteristics
   * @param notification The notification to create a key for
   * @returns A string key for grouping
   */
  private createGroupingKey(notification: Notification): string {
    // Extract common patterns from title and content
    const titlePattern = this.extractPattern(notification.title);
    const contentPattern = this.extractPattern(notification.content);
    
    // Create a key based on type, title pattern, and content pattern
    return `${notification.type}|${titlePattern}|${contentPattern}`;
  }

  /**
   * Extract a pattern from text by removing variable parts
   * @param text The text to extract a pattern from
   * @returns A pattern string
   */
  private extractPattern(text: string): string {
    // Remove numbers, dates, and other variable parts
    return text
      .replace(/\d+/g, 'NUMBER')
      .replace(/\b\d{4}-\d{2}-\d{2}\b/g, 'DATE')
      .replace(/\b\d{1,2}:\d{2}(?::\d{2})?\b/g, 'TIME')
      .replace(/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g, 'EMAIL')
      .replace(/\b\d{3}-\d{3}-\d{4}\b/g, 'PHONE')
      .trim();
  }

  /**
   * Create an aggregated notification from a group of similar notifications
   * @param group The group of notifications
   * @param groupingKey The grouping key
   * @returns An aggregated notification
   */
  private createAggregatedNotification(group: Notification[], groupingKey: string): Notification {
    const first = group[0];
    
    // Create a summary title
    const summaryTitle = `${group.length} similar ${first.type} notifications`;
    
    // Create a summary content
    let summaryContent = `You have ${group.length} similar notifications:\n\n`;
    
    // Add details for the first few notifications (limit to 5 for brevity)
    const displayLimit = Math.min(group.length, 5);
    for (let i = 0; i < displayLimit; i++) {
      const notification = group[i];
      summaryContent += `${i + 1}. ${notification.title}\n`;
    }
    
    if (group.length > displayLimit) {
      summaryContent += `\n... and ${group.length - displayLimit} more similar notifications.`;
    }
    
    // Create the aggregated notification
    return {
      id: `aggregated-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      userId: first.userId,
      type: first.type,
      title: summaryTitle,
      content: summaryContent,
      status: NotificationStatus.PENDING,
      priority: first.priority,
      deviceId: first.deviceId,
      deviceType: first.deviceType,
      metadata: {
        ...first.metadata,
        aggregated: true,
        originalCount: group.length,
        groupingKey: groupingKey
      },
      createdAt: new Date(),
      updatedAt: new Date()
    };
  }

  /**
   * Generate a digest title based on aggregated notifications
   * @param notifications The aggregated notifications
   * @param type The notification type
   * @returns A digest title
   */
  private generateDigestTitle(notifications: Notification[], type: NotificationType): string {
    if (notifications.length === 1) {
      return notifications[0].title;
    }
    
    return `${notifications.length} ${type} notifications`;
  }

  /**
   * Generate digest content based on aggregated notifications
   * @param notifications The aggregated notifications
   * @param type The notification type
   * @returns Digest content
   */
  private generateDigestContent(notifications: Notification[], type: NotificationType): string {
    if (notifications.length === 1) {
      return notifications[0].content;
    }
    
    let content = `You have ${notifications.length} ${type} notifications:\n\n`;
    
    // Add details for each notification (limit to 20 for brevity)
    const displayLimit = Math.min(notifications.length, 20);
    for (let i = 0; i < displayLimit; i++) {
      const notification = notifications[i];
      
      if (notification.metadata?.aggregated) {
        // This is an aggregated notification
        content += `${i + 1}. ${notification.title}\n`;
      } else {
        // This is a single notification
        content += `${i + 1}. ${notification.title}\n`;
      }
    }
    
    if (notifications.length > displayLimit) {
      content += `\n... and ${notifications.length - displayLimit} more notifications.`;
    }
    
    return content;
  }

  /**
   * Update user notification count for frequency analysis
   * @param userId The user ID
   */
  private updateUserNotificationCount(userId: string): void {
    const now = new Date();
    const key = `count:${userId}`;
    
    if (!this.userNotificationCounts.has(key)) {
      this.userNotificationCounts.set(key, { count: 0, lastReset: now });
    }
    
    const userCount = this.userNotificationCounts.get(key)!;
    
    // Reset count if it's been more than an hour since last reset
    if (now.getTime() - userCount.lastReset.getTime() > 3600000) { // 1 hour
      userCount.count = 0;
      userCount.lastReset = now;
    }
    
    userCount.count++;
  }

  /**
   * Check if notifications should be sent as a digest based on frequency
   * @param userId The user ID
   * @param type The notification type
   * @param frequencyThreshold Number of notifications per time window that triggers digest mode
   * @param timeWindow Time window in seconds to check frequency (default: 3600 seconds/1 hour)
   * @returns True if digest mode should be used, false otherwise
   */
  async shouldUseDigestMode(
    userId: string,
    type: NotificationType,
    frequencyThreshold: number = 10,
    timeWindow: number = 3600
  ): Promise<boolean> {
    const bucketKey = `digest:${userId}:${type}`;
    const bucket = this.digestBuckets.get(bucketKey);
    
    if (!bucket) {
      return false;
    }
    
    // Count notifications in the current time window
    const now = Date.now();
    const windowStart = now - (timeWindow * 1000);
    
    const recentNotifications = bucket.filter(notification => 
      notification.createdAt.getTime() > windowStart
    );
    
    // Also check user's overall notification frequency
    const userCountKey = `count:${userId}`;
    const userCount = this.userNotificationCounts.get(userCountKey);
    
    return recentNotifications.length >= frequencyThreshold || 
           (userCount ? userCount.count >= frequencyThreshold * 2 : false);
  }

  /**
   * Create a digest notification from a group of notifications
   * @param notifications The notifications to include in the digest
   * @param userId The user ID
   * @param type The notification type
   * @returns A digest notification
   */
  private async createDigestNotification(
    notifications: Notification[],
    userId: string,
    type: NotificationType
  ): Promise<Notification> {
    // Generate digest content
    const title = this.generateDigestTitle(notifications, type);
    const content = this.generateDigestContent(notifications, type);
    
    // Send the digest notification using the service's sendNotification method
    return await this.notificationService.sendNotification(
      userId,
      type,
      title,
      content,
      Math.max(...notifications.map(n => n.priority)),
      undefined, // scheduledAt
      undefined, // deviceId
      undefined, // deviceType
      `digest-${Date.now()}` // dedupeKey
    );
  }
}