import { Notification, NotificationStatus, NotificationType } from '../../domain/models/Notification';
import { NotificationRepository } from '../../domain/repositories/NotificationRepository';
import * as admin from 'firebase-admin';
import * as fs from 'fs';
import * as path from 'path';

export class FirestoreNotificationRepositoryImpl implements NotificationRepository {
  private db: FirebaseFirestore.Firestore;
  private initialized: boolean = false;

  constructor() {
    // Initialize Firebase Admin SDK
    this.initializeFirebase();
    
    this.db = admin.firestore();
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
      console.log('Firebase Admin SDK initialized successfully for Firestore');
    } catch (error) {
      console.error('Failed to initialize Firebase Admin SDK for Firestore:', error);
      this.initialized = false;
    }
  }

  async create(notification: Omit<Notification, 'id' | 'createdAt' | 'updatedAt'>): Promise<Notification> {
    if (!this.initialized) {
      throw new Error('Firestore not initialized');
    }

    try {
      const newNotification: Notification = {
        id: this.generateId(),
        ...notification,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      // Convert dates to Firestore Timestamps
      const firestoreNotification = {
        ...newNotification,
        createdAt: admin.firestore.Timestamp.fromDate(newNotification.createdAt),
        updatedAt: admin.firestore.Timestamp.fromDate(newNotification.updatedAt),
        scheduledAt: newNotification.scheduledAt ? admin.firestore.Timestamp.fromDate(newNotification.scheduledAt) : null,
        sentAt: newNotification.sentAt ? admin.firestore.Timestamp.fromDate(newNotification.sentAt) : null,
        readAt: newNotification.readAt ? admin.firestore.Timestamp.fromDate(newNotification.readAt) : null
      };
      
      await this.db.collection('notifications').doc(newNotification.id).set(firestoreNotification);
      
      return newNotification;
    } catch (error) {
      console.error('Error creating notification in Firestore:', error);
      throw new Error('Failed to create notification');
    }
  }

  async findById(id: string): Promise<Notification | null> {
    if (!this.initialized) {
      throw new Error('Firestore not initialized');
    }

    try {
      const doc = await this.db.collection('notifications').doc(id).get();
      
      if (!doc.exists) {
        return null;
      }
      
      const data = doc.data();
      if (!data) {
        return null;
      }
      
      return this.convertFirestoreDataToNotification(data);
    } catch (error) {
      console.error('Error finding notification by ID in Firestore:', error);
      throw new Error('Failed to find notification');
    }
  }

  async findByUserId(userId: string): Promise<Notification[]> {
    if (!this.initialized) {
      throw new Error('Firestore not initialized');
    }

    try {
      const snapshot = await this.db
        .collection('notifications')
        .where('userId', '==', userId)
        .orderBy('createdAt', 'desc')
        .get();
      
      const notifications: Notification[] = [];
      snapshot.forEach(doc => {
        const data = doc.data();
        notifications.push(this.convertFirestoreDataToNotification(data));
      });
      
      return notifications;
    } catch (error) {
      console.error('Error finding notifications by user ID in Firestore:', error);
      throw new Error('Failed to find notifications');
    }
  }

  async findByUserIdAndStatus(userId: string, status: NotificationStatus): Promise<Notification[]> {
    if (!this.initialized) {
      throw new Error('Firestore not initialized');
    }

    try {
      const snapshot = await this.db
        .collection('notifications')
        .where('userId', '==', userId)
        .where('status', '==', status)
        .orderBy('createdAt', 'desc')
        .get();
      
      const notifications: Notification[] = [];
      snapshot.forEach(doc => {
        const data = doc.data();
        notifications.push(this.convertFirestoreDataToNotification(data));
      });
      
      return notifications;
    } catch (error) {
      console.error('Error finding notifications by user ID and status in Firestore:', error);
      throw new Error('Failed to find notifications');
    }
  }

  async findByType(type: NotificationType): Promise<Notification[]> {
    if (!this.initialized) {
      throw new Error('Firestore not initialized');
    }

    try {
      const snapshot = await this.db
        .collection('notifications')
        .where('type', '==', type)
        .orderBy('createdAt', 'desc')
        .get();
      
      const notifications: Notification[] = [];
      snapshot.forEach(doc => {
        const data = doc.data();
        notifications.push(this.convertFirestoreDataToNotification(data));
      });
      
      return notifications;
    } catch (error) {
      console.error('Error finding notifications by type in Firestore:', error);
      throw new Error('Failed to find notifications');
    }
  }

  async findByUserIdAndDeviceId(userId: string, deviceId: string): Promise<Notification[]> {
    if (!this.initialized) {
      throw new Error('Firestore not initialized');
    }

    try {
      const snapshot = await this.db
        .collection('notifications')
        .where('userId', '==', userId)
        .where('deviceId', '==', deviceId)
        .orderBy('createdAt', 'desc')
        .get();
      
      const notifications: Notification[] = [];
      snapshot.forEach(doc => {
        const data = doc.data();
        notifications.push(this.convertFirestoreDataToNotification(data));
      });
      
      return notifications;
    } catch (error) {
      console.error('Error finding notifications by user ID and device ID in Firestore:', error);
      throw new Error('Failed to find notifications');
    }
  }

  async update(id: string, updates: Partial<Notification>): Promise<Notification> {
    if (!this.initialized) {
      throw new Error('Firestore not initialized');
    }

    try {
      const notificationRef = this.db.collection('notifications').doc(id);
      const doc = await notificationRef.get();
      
      if (!doc.exists) {
        throw new Error('Notification not found');
      }
      
      // Prepare updates with timestamp
      const updateData: any = {
        ...updates,
        updatedAt: admin.firestore.Timestamp.fromDate(new Date())
      };
      
      // Remove undefined values
      Object.keys(updateData).forEach(key => {
        if (updateData[key] === undefined) {
          delete updateData[key];
        }
      });
      
      await notificationRef.update(updateData);
      
      // Return updated notification
      const updatedDoc = await notificationRef.get();
      const data = updatedDoc.data();
      
      if (!data) {
        throw new Error('Failed to retrieve updated notification');
      }
      
      return this.convertFirestoreDataToNotification(data);
    } catch (error) {
      console.error('Error updating notification in Firestore:', error);
      throw new Error('Failed to update notification');
    }
  }

  async delete(id: string): Promise<void> {
    if (!this.initialized) {
      throw new Error('Firestore not initialized');
    }

    try {
      await this.db.collection('notifications').doc(id).delete();
    } catch (error) {
      console.error('Error deleting notification from Firestore:', error);
      throw new Error('Failed to delete notification');
    }
  }

  async deleteByUserId(userId: string): Promise<number> {
    if (!this.initialized) {
      throw new Error('Firestore not initialized');
    }

    try {
      const snapshot = await this.db
        .collection('notifications')
        .where('userId', '==', userId)
        .get();
      
      const batch = this.db.batch();
      let count = 0;
      
      snapshot.forEach(doc => {
        batch.delete(doc.ref);
        count++;
      });
      
      if (count > 0) {
        await batch.commit();
      }
      
      return count;
    } catch (error) {
      console.error('Error deleting notifications by user ID from Firestore:', error);
      throw new Error('Failed to delete notifications');
    }
  }

  async markAsRead(id: string): Promise<Notification> {
    if (!this.initialized) {
      throw new Error('Firestore not initialized');
    }

    try {
      const notificationRef = this.db.collection('notifications').doc(id);
      const doc = await notificationRef.get();
      
      if (!doc.exists) {
        throw new Error('Notification not found');
      }
      
      const now = new Date();
      await notificationRef.update({
        status: NotificationStatus.READ,
        readAt: admin.firestore.Timestamp.fromDate(now),
        updatedAt: admin.firestore.Timestamp.fromDate(now)
      });
      
      // Return updated notification
      const updatedDoc = await notificationRef.get();
      const data = updatedDoc.data();
      
      if (!data) {
        throw new Error('Failed to retrieve updated notification');
      }
      
      return this.convertFirestoreDataToNotification(data);
    } catch (error) {
      console.error('Error marking notification as read in Firestore:', error);
      throw new Error('Failed to mark notification as read');
    }
  }

  async markAsSent(id: string): Promise<Notification> {
    if (!this.initialized) {
      throw new Error('Firestore not initialized');
    }

    try {
      const notificationRef = this.db.collection('notifications').doc(id);
      const doc = await notificationRef.get();
      
      if (!doc.exists) {
        throw new Error('Notification not found');
      }
      
      const now = new Date();
      await notificationRef.update({
        status: NotificationStatus.SENT,
        sentAt: admin.firestore.Timestamp.fromDate(now),
        updatedAt: admin.firestore.Timestamp.fromDate(now)
      });
      
      // Return updated notification
      const updatedDoc = await notificationRef.get();
      const data = updatedDoc.data();
      
      if (!data) {
        throw new Error('Failed to retrieve updated notification');
      }
      
      return this.convertFirestoreDataToNotification(data);
    } catch (error) {
      console.error('Error marking notification as sent in Firestore:', error);
      throw new Error('Failed to mark notification as sent');
    }
  }

  async getUnreadCount(userId: string): Promise<number> {
    if (!this.initialized) {
      throw new Error('Firestore not initialized');
    }

    try {
      const snapshot = await this.db
        .collection('notifications')
        .where('userId', '==', userId)
        .where('status', '!=', NotificationStatus.READ)
        .get();
      
      return snapshot.size;
    } catch (error) {
      console.error('Error getting unread notification count from Firestore:', error);
      throw new Error('Failed to get unread notification count');
    }
  }

  private convertFirestoreDataToNotification(data: FirebaseFirestore.DocumentData): Notification {
    return {
      id: data.id,
      userId: data.userId,
      type: data.type,
      title: data.title,
      content: data.content,
      status: data.status,
      priority: data.priority,
      scheduledAt: data.scheduledAt ? data.scheduledAt.toDate() : undefined,
      sentAt: data.sentAt ? data.sentAt.toDate() : undefined,
      readAt: data.readAt ? data.readAt.toDate() : undefined,
      deviceId: data.deviceId,
      deviceType: data.deviceType,
      metadata: data.metadata,
      createdAt: data.createdAt.toDate(),
      updatedAt: data.updatedAt.toDate()
    };
  }

  private generateId(): string {
    return `notif_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  async findByPingMoments(userId: string): Promise<Notification[]> {
    if (!this.initialized) {
      throw new Error('Firestore not initialized');
    }

    try {
      // Query for notifications related to ping moments
      const snapshot = await this.db
        .collection('notifications')
        .where('userId', '==', userId)
        .where('metadata.pingMoment', '==', true)  // Assuming ping moment notifications have this flag
        .orderBy('createdAt', 'desc')
        .get();
      
      const notifications: Notification[] = [];
      snapshot.forEach(doc => {
        const data = doc.data();
        notifications.push(this.convertFirestoreDataToNotification(data));
      });
      
      return notifications;
    } catch (error) {
      console.error('Error finding ping moment notifications in Firestore:', error);
      throw new Error('Failed to find ping moment notifications');
    }
  }

  async findByDebateRooms(userId: string): Promise<Notification[]> {
    if (!this.initialized) {
      throw new Error('Firestore not initialized');
    }

    try {
      // Query for notifications related to debate rooms
      const snapshot = await this.db
        .collection('notifications')
        .where('userId', '==', userId)
        .where('metadata.debateRoomId', '!=', null)  // Assuming debate room notifications have this metadata
        .orderBy('createdAt', 'desc')
        .get();
      
      const notifications: Notification[] = [];
      snapshot.forEach(doc => {
        const data = doc.data();
        notifications.push(this.convertFirestoreDataToNotification(data));
      });
      
      return notifications;
    } catch (error) {
      console.error('Error finding debate room notifications in Firestore:', error);
      throw new Error('Failed to find debate room notifications');
    }
  }

  async findBySkillSwap(userId: string): Promise<Notification[]> {
    if (!this.initialized) {
      throw new Error('Firestore not initialized');
    }

    try {
      // Query for notifications related to skill swap
      const snapshot = await this.db
        .collection('notifications')
        .where('userId', '==', userId)
        .where('metadata.skillSwap', '==', true)  // Assuming skill swap notifications have this flag
        .orderBy('createdAt', 'desc')
        .get();
      
      const notifications: Notification[] = [];
      snapshot.forEach(doc => {
        const data = doc.data();
        notifications.push(this.convertFirestoreDataToNotification(data));
      });
      
      return notifications;
    } catch (error) {
      console.error('Error finding skill swap notifications in Firestore:', error);
      throw new Error('Failed to find skill swap notifications');
    }
  }

  async findByHangouts(userId: string): Promise<Notification[]> {
    if (!this.initialized) {
      throw new Error('Firestore not initialized');
    }

    try {
      // Query for notifications related to hangouts
      const snapshot = await this.db
        .collection('notifications')
        .where('userId', '==', userId)
        .where('metadata.hangout', '==', true)  // Assuming hangout notifications have this flag
        .orderBy('createdAt', 'desc')
        .get();
      
      const notifications: Notification[] = [];
      snapshot.forEach(doc => {
        const data = doc.data();
        notifications.push(this.convertFirestoreDataToNotification(data));
      });
      
      return notifications;
    } catch (error) {
      console.error('Error finding hangout notifications in Firestore:', error);
      throw new Error('Failed to find hangout notifications');
    }
  }

  async findBySurpriseEvents(userId: string): Promise<Notification[]> {
    if (!this.initialized) {
      throw new Error('Firestore not initialized');
    }

    try {
      // Query for notifications related to surprise events
      const snapshot = await this.db
        .collection('notifications')
        .where('userId', '==', userId)
        .where('metadata.surpriseEvent', '==', true)  // Assuming surprise event notifications have this flag
        .orderBy('createdAt', 'desc')
        .get();
      
      const notifications: Notification[] = [];
      snapshot.forEach(doc => {
        const data = doc.data();
        notifications.push(this.convertFirestoreDataToNotification(data));
      });
      
      return notifications;
    } catch (error) {
      console.error('Error finding surprise event notifications in Firestore:', error);
      throw new Error('Failed to find surprise event notifications');
    }
  }
}