import { loadConfig } from "../../../config/app-config";

export interface PushNotificationPayload {
  title: string;
  body: string;
  data?: Record<string, any>;
  userId: string;
  conversationId: string;
}

export interface NotificationProvider {
  send(token: string, payload: PushNotificationPayload): Promise<boolean>;
}

export class FCMNotificationProvider implements NotificationProvider {
  private serverKey: string;

  constructor(serverKey: string) {
    this.serverKey = serverKey;
  }

  async send(
    token: string,
    payload: PushNotificationPayload,
  ): Promise<boolean> {
    try {
      const response = await fetch("https://fcm.googleapis.com/fcm/send", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `key=${this.serverKey}`,
        },
        body: JSON.stringify({
          to: token,
          notification: {
            title: payload.title,
            body: payload.body,
          },
          data: payload.data,
        }),
      });

      if (!response.ok) {
        console.error(`FCM error: ${response.status} ${response.statusText}`);
        return false;
      }

      const data = (await response.json()) as any;
      if (data.failure > 0) {
        console.error("FCM failure:", data.results);
        return false;
      }

      return true;
    } catch (error) {
      console.error("FCM network error:", error);
      return false;
    }
  }
}

export class ConsoleNotificationProvider implements NotificationProvider {
  async send(
    token: string,
    payload: PushNotificationPayload,
  ): Promise<boolean> {
    console.log(
      `[Mock Push] To: ${token}, Title: ${payload.title}, Body: ${payload.body}`,
    );
    return true;
  }
}

export interface NotificationService {
  sendPushNotification(payload: PushNotificationPayload): Promise<boolean>;
  sendBulkPushNotifications(
    payloads: PushNotificationPayload[],
  ): Promise<boolean[]>;
  registerDeviceToken(
    userId: string,
    deviceToken: string,
    deviceType: string,
  ): Promise<void>;
  unregisterDeviceToken(userId: string, deviceToken: string): Promise<void>;
}

export class NotificationServiceImpl implements NotificationService {
  private deviceTokens: Map<
    string,
    { token: string; type: string; userId: string }[]
  > = new Map();
  private provider: NotificationProvider;

  constructor() {
    const config = loadConfig();
    if (config.fcmServerKey) {
      this.provider = new FCMNotificationProvider(config.fcmServerKey);
    } else {
      console.warn(
        "FCM_SERVER_KEY not configured. Using ConsoleNotificationProvider.",
      );
      this.provider = new ConsoleNotificationProvider();
    }
  }

  /**
   * Send a push notification to a user
   * @param payload The notification payload
   * @returns true if sent successfully to at least one device
   */
  async sendPushNotification(
    payload: PushNotificationPayload,
  ): Promise<boolean> {
    try {
      // Get device tokens for the user
      const userTokens = this.deviceTokens.get(payload.userId) || [];

      if (userTokens.length === 0) {
        console.debug(`No device tokens registered for user ${payload.userId}`);
        return false;
      }

      console.log(
        `Sending push notification to user ${payload.userId}:`,
        payload,
      );

      const results = await Promise.all(
        userTokens.map((device) => this.provider.send(device.token, payload)),
      );

      return results.some((result) => result === true);
    } catch (error) {
      console.error("Failed to send push notification:", error);
      return false;
    }
  }

  /**
   * Send push notifications to multiple users
   * @param payloads Array of notification payloads
   * @returns Array of results for each notification
   */
  async sendBulkPushNotifications(
    payloads: PushNotificationPayload[],
  ): Promise<boolean[]> {
    // Send notifications concurrently
    const promises = payloads.map((payload) =>
      this.sendPushNotification(payload),
    );
    const results = await Promise.all(promises);
    return results;
  }

  /**
   * Register a device token for a user
   * @param userId The user ID
   * @param deviceToken The device token
   * @param deviceType The device type (e.g., 'ios', 'android', 'web')
   */
  async registerDeviceToken(
    userId: string,
    deviceToken: string,
    deviceType: string,
  ): Promise<void> {
    if (!this.deviceTokens.has(userId)) {
      this.deviceTokens.set(userId, []);
    }

    const userTokens = this.deviceTokens.get(userId)!;

    // Check if token already exists
    const existingTokenIndex = userTokens.findIndex(
      (token) => token.token === deviceToken,
    );

    if (existingTokenIndex >= 0) {
      // Update existing token
      userTokens[existingTokenIndex] = {
        token: deviceToken,
        type: deviceType,
        userId,
      };
    } else {
      // Add new token
      userTokens.push({ token: deviceToken, type: deviceType, userId });
    }

    console.log(
      `Device token registered for user ${userId}: ${deviceToken} (${deviceType})`,
    );
  }

  /**
   * Unregister a device token for a user
   * @param userId The user ID
   * @param deviceToken The device token to remove
   */
  async unregisterDeviceToken(
    userId: string,
    deviceToken: string,
  ): Promise<void> {
    const userTokens = this.deviceTokens.get(userId);

    if (userTokens) {
      const tokenIndex = userTokens.findIndex(
        (token) => token.token === deviceToken,
      );

      if (tokenIndex >= 0) {
        userTokens.splice(tokenIndex, 1);
        console.log(
          `Device token unregistered for user ${userId}: ${deviceToken}`,
        );
      }
    }
  }

  /**
   * Get all device tokens for a user
   * @param userId The user ID
   * @returns Array of device tokens
   */
  getDeviceTokensForUser(userId: string): { token: string; type: string }[] {
    return this.deviceTokens.get(userId) || [];
  }
}
