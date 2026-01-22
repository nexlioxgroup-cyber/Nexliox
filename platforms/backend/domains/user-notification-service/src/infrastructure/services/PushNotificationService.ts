import * as admin from 'firebase-admin';
import { Notification } from '../../domain/models/Notification';
import * as fs from 'fs';
import * as path from 'path';

export interface PushNotificationProvider {
  sendPushNotification(userId: string, notification: Notification): Promise<boolean>;
}

export class FCMNotificationService implements PushNotificationProvider {
  private initialized: boolean = false;

  constructor() {
    // Initialize Firebase Admin SDK
    this.initializeFirebase();
  }

  private async initializeFirebase(): Promise<void> {
    try {
      // Check if Firebase is already initialized
      if (admin.apps.length > 0) {
        this.initialized = true;
        return;
      }

      // Get Firebase configuration from environment variables
      const serviceAccountPath = process.env.FIREBASE_SERVICE_ACCOUNT_KEY_PATH || 
                               path.join(__dirname, '../../../config/firebase-service-account.json');
      const projectId = process.env.FIREBASE_PROJECT_ID;

      // Check if service account file exists
      if (!fs.existsSync(serviceAccountPath)) {
        console.warn(`Firebase service account file not found at ${serviceAccountPath}`);
        return;
      }

      // Load service account credentials
      const serviceAccount = JSON.parse(fs.readFileSync(serviceAccountPath, 'utf8'));

      // Initialize Firebase Admin SDK
      admin.initializeApp({
        credential: admin.credential.cert(serviceAccount),
        projectId: projectId || serviceAccount.project_id
      });

      this.initialized = true;
      console.log('Firebase Admin SDK initialized successfully');
    } catch (error) {
      console.error('Failed to initialize Firebase Admin SDK:', error);
      this.initialized = false;
    }
  }

  async sendPushNotification(userId: string, notification: Notification): Promise<boolean> {
    if (!this.initialized) {
      console.error('Firebase Admin SDK not initialized');
      return false;
    }

    try {
      // Get the user's FCM token from a database or cache
      // In a real implementation, this would query a database or cache service
      const fcmToken = await this.getUserFCMToken(userId);
      if (!fcmToken) {
        console.log(`No FCM token found for user ${userId}`);
        return false;
      }

      // Prepare the FCM message
      const message: admin.messaging.Message = {
        token: fcmToken,
        notification: {
          title: notification.title,
          body: notification.content,
        },
        data: {
          notificationId: notification.id,
          userId: userId,
          type: notification.type,
          // Add other custom data as needed
        },
        android: {
          priority: 'high',
          notification: {
            channelId: 'default'
          }
        },
        apns: {
          headers: {
            'apns-priority': '10'
          },
          payload: {
            aps: {
              alert: {
                title: notification.title,
                body: notification.content
              },
              sound: 'default'
            }
          }
        }
      };

      // Send the push notification using FCM
      const response = await admin.messaging().send(message);
      console.log('Successfully sent message:', response);
      
      return true;
    } catch (error: any) {
      console.error('Error sending push notification:', error);
      
      // Handle specific FCM errors
      if (error.code === 'messaging/invalid-registration-token' || 
          error.code === 'messaging/registration-token-not-registered') {
        // Token is invalid, should remove it from database
        console.warn(`Invalid FCM token for user ${userId}, token should be removed`);
      }
      
      return false;
    }
  }

  private async getUserFCMToken(userId: string): Promise<string | null> {
    // In a real implementation, we would query a database to get the user's FCM token
    // For demonstration purposes, we'll return a mock token
    // A real implementation would look something like:
    // const userDevice = await database.getUserDeviceToken(userId);
    // return userDevice?.fcmToken || null;
    
    console.log(`Getting FCM token for user ${userId}`);
    // Return a mock token for demonstration
    return `fcm-token-for-${userId}`;
  }
}

// APNs implementation would go here if needed
export class APNsNotificationService implements PushNotificationProvider {
  async sendPushNotification(userId: string, notification: Notification): Promise<boolean> {
    // Implementation for Apple Push Notification Service
    // This would require the APNs certificate/key and proper setup
    
    console.log(`Sending APNs notification to user ${userId}`);
    console.log(`Notification: ${notification.title} - ${notification.content}`);
    
    // In a real implementation, this would:
    // 1. Load APNs certificate/key
    // 2. Connect to APNs
    // 3. Send notification
    // 4. Handle response
    
    // For now, simulate successful sending
    return true;
  }
}

export class PushNotificationService {
  private fcmService: FCMNotificationService;
  private apnsService: APNsNotificationService;

  constructor() {
    this.fcmService = new FCMNotificationService();
    this.apnsService = new APNsNotificationService();
  }

  async sendPushNotification(userId: string, notification: Notification, platform: 'android' | 'ios' | 'both' = 'both'): Promise<boolean> {
    let success = false;
    
    try {
      // Determine which platform(s) to send to
      if (platform === 'android' || platform === 'both') {
        success = await this.fcmService.sendPushNotification(userId, notification) || success;
      }
      
      if (platform === 'ios' || platform === 'both') {
        success = await this.apnsService.sendPushNotification(userId, notification) || success;
      }
      
      return success;
    } catch (error) {
      console.error('Error in push notification service:', error);
      return false;
    }
  }
}