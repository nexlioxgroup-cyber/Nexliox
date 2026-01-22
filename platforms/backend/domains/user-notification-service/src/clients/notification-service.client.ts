/**
 * Notification Service Client
 * 
 * HTTP client for interacting with the User Notification Service API.
 */

interface NotificationResponse<T> {
  success: boolean;
  data: T;
  error?: string;
}

interface Notification {
  id: string;
  userId: string;
  type: string;
  title: string;
  body: string;
  data?: Record<string, unknown>;
  isRead: boolean;
  createdAt: string;
}

interface NotificationPreferences {
  userId: string;
  email: boolean;
  push: boolean;
  sms: boolean;
  categories: Record<string, { email: boolean; push: boolean; sms: boolean }>;
}

interface PushToken {
  id: string;
  userId: string;
  token: string;
  platform: 'ios' | 'android' | 'web';
  createdAt: string;
}

export class NotificationServiceClient {
  private readonly baseUrl: string;
  private authToken?: string;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
  }

  setAuthToken(token: string): void {
    this.authToken = token;
  }

  private getHeaders(): Record<string, string> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    if (this.authToken) {
      headers['Authorization'] = `Bearer ${this.authToken}`;
    }
    return headers;
  }

  async sendNotification(
    userId: string,
    notification: {
      type: string;
      title: string;
      body: string;
      data?: Record<string, unknown>;
    }
  ): Promise<NotificationResponse<{ notificationId: string; sent: boolean }>> {
    const response = await fetch(`${this.baseUrl}/api/v1/notifications/send`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify({ userId, ...notification }),
    });
    return response.json();
  }

  async sendBatchNotifications(
    notifications: Array<{
      userId: string;
      type: string;
      title: string;
      body: string;
      data?: Record<string, unknown>;
    }>
  ): Promise<NotificationResponse<{ sent: number; failed: number }>> {
    const response = await fetch(`${this.baseUrl}/api/v1/notifications/batch`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify({ notifications }),
    });
    return response.json();
  }

  async getUserNotifications(
    userId: string,
    options: { cursor?: string; limit?: number; unreadOnly?: boolean } = {}
  ): Promise<NotificationResponse<{ notifications: Notification[]; hasMore: boolean; nextCursor?: string }>> {
    const params = new URLSearchParams({
      limit: String(options.limit || 20),
      ...(options.cursor && { cursor: options.cursor }),
      ...(options.unreadOnly && { unreadOnly: 'true' }),
    });

    const response = await fetch(
      `${this.baseUrl}/api/v1/notifications/user/${userId}?${params}`,
      {
        method: 'GET',
        headers: this.getHeaders(),
      }
    );
    return response.json();
  }

  async markAsRead(
    notificationIds: string[]
  ): Promise<NotificationResponse<{ updated: number }>> {
    const response = await fetch(`${this.baseUrl}/api/v1/notifications/mark-read`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify({ notificationIds }),
    });
    return response.json();
  }

  async getPreferences(
    userId: string
  ): Promise<NotificationResponse<NotificationPreferences>> {
    const response = await fetch(
      `${this.baseUrl}/api/v1/notifications/preferences/${userId}`,
      {
        method: 'GET',
        headers: this.getHeaders(),
      }
    );
    return response.json();
  }

  async updatePreferences(
    userId: string,
    preferences: Partial<NotificationPreferences>
  ): Promise<NotificationResponse<NotificationPreferences>> {
    const response = await fetch(
      `${this.baseUrl}/api/v1/notifications/preferences/${userId}`,
      {
        method: 'PUT',
        headers: this.getHeaders(),
        body: JSON.stringify(preferences),
      }
    );
    return response.json();
  }

  async registerPushToken(
    userId: string,
    token: string,
    platform: 'ios' | 'android' | 'web'
  ): Promise<NotificationResponse<PushToken>> {
    const response = await fetch(`${this.baseUrl}/api/v1/notifications/push-tokens`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify({ userId, token, platform }),
    });
    return response.json();
  }

  async removePushToken(tokenId: string): Promise<NotificationResponse<{ removed: boolean }>> {
    const response = await fetch(
      `${this.baseUrl}/api/v1/notifications/push-tokens/${tokenId}`,
      {
        method: 'DELETE',
        headers: this.getHeaders(),
      }
    );
    return response.json();
  }
}
