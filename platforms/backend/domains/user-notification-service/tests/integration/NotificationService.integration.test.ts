/**
 * Integration tests for NotificationService
 * Tests the full flow of notification creation, delivery, and management
 */

import { NotificationServiceImpl } from '../../src/application/services/NotificationServiceImpl';
import { FirestoreNotificationRepositoryImpl } from '../../src/infrastructure/repositories/FirestoreNotificationRepositoryImpl';
import { NotificationPreferenceRepositoryImpl } from '../../src/infrastructure/repositories/NotificationPreferenceRepositoryImpl';
import { NotificationTemplateRepositoryImpl } from '../../src/infrastructure/repositories/NotificationTemplateRepositoryImpl';
import { Notification, NotificationType, NotificationStatus } from '../../src/domain/models/Notification';
import { TemplateType } from '../../src/domain/models/NotificationTemplate';

describe('NotificationService Integration Tests', () => {
  let notificationService: NotificationServiceImpl;
  let firestoreRepository: FirestoreNotificationRepositoryImpl;
  let preferenceRepository: NotificationPreferenceRepositoryImpl;
  let templateRepository: NotificationTemplateRepositoryImpl;

  beforeAll(async () => {
    // Initialize repositories with real Firebase Firestore
    firestoreRepository = new FirestoreNotificationRepositoryImpl();
    preferenceRepository = new NotificationPreferenceRepositoryImpl();
    templateRepository = new NotificationTemplateRepositoryImpl();
    
    notificationService = new NotificationServiceImpl(
      firestoreRepository,
      preferenceRepository,
      templateRepository
    );
  });

  describe('Complete Notification Workflow', () => {
    let testUserId: string;

    beforeEach(() => {
      testUserId = `test-user-${Date.now()}`;
    });

    it('should create and send a push notification end-to-end', async () => {
      const title = 'Integration Test Notification';
      const content = 'This is a test notification';

      const notification = await notificationService.sendNotification(
        testUserId,
        NotificationType.PUSH,
        title,
        content
      );

      expect(notification).toBeDefined();
      expect(notification.userId).toBe(testUserId);
      expect(notification.type).toBe(NotificationType.PUSH);
      expect(notification.title).toBe(title);
      expect(notification.content).toBe(content);

      // Retrieve and verify
      const retrieved = await notificationService.getNotificationById(notification.id);
      expect(retrieved).toBeDefined();
      expect(retrieved?.id).toBe(notification.id);
    });

    it('should handle notification preferences correctly', async () => {
      // Set preferences to disable email
      const prefs = await notificationService.updateNotificationPreferences(testUserId, {
        emailEnabled: false,
        pushEnabled: true
      });

      expect(prefs.emailEnabled).toBe(false);
      expect(prefs.pushEnabled).toBe(true);

      // Verify email notifications are rejected
      await expect(
        notificationService.sendNotification(
          testUserId,
          NotificationType.EMAIL,
          'Test',
          'Test'
        )
      ).rejects.toThrow();
    });

    it('should mark notification as read', async () => {
      const notification = await notificationService.sendNotification(
        testUserId,
        NotificationType.PUSH,
        'Test',
        'Test'
      );

      const updated = await notificationService.markNotificationAsRead(notification.id);

      expect(updated.status).toBe(NotificationStatus.READ);
      expect(updated.readAt).toBeDefined();
    });

    it('should delete notifications', async () => {
      const notification = await notificationService.sendNotification(
        testUserId,
        NotificationType.EMAIL,
        'Test',
        'Test'
      );

      await notificationService.deleteNotification(notification.id);

      const deleted = await notificationService.getNotificationById(notification.id);
      expect(deleted).toBeNull();
    });

    it('should respect rate limiting', async () => {
      // Send multiple notifications rapidly to trigger rate limiting
      let rateLimitExceeded = false;

      try {
        for (let i = 0; i < 200; i++) {
          await notificationService.sendNotification(
            testUserId,
            NotificationType.PUSH,
            `Test ${i}`,
            `Content ${i}`
          );
        }
      } catch (error: any) {
        if (error.message.includes('Rate limit')) {
          rateLimitExceeded = true;
        }
      }

      expect(rateLimitExceeded).toBe(true);
    });

    it('should prevent duplicate notifications', async () => {
      const dedupeKey = `dedupe-test-${Date.now()}`;

      // Send first notification
      const notification1 = await notificationService.sendNotification(
        testUserId,
        NotificationType.PUSH,
        'Test',
        'Test',
        0,
        undefined,
        undefined,
        undefined,
        dedupeKey
      );

      // Try to send duplicate
      await expect(
        notificationService.sendNotification(
          testUserId,
          NotificationType.PUSH,
          'Test',
          'Test',
          0,
          undefined,
          undefined,
          undefined,
          dedupeKey
        )
      ).rejects.toThrow('Duplicate');
    });
  });

  describe('Template Management', () => {
    it('should create and retrieve templates', async () => {
      const template = await notificationService.createNotificationTemplate(
        'Welcome Email',
        TemplateType.WELCOME,
        'Welcome to {{appName}}!',
        'Welcome'
      );

      expect(template).toBeDefined();
      expect(template.name).toBe('Welcome Email');
      expect(template.type).toBe(TemplateType.WELCOME);

      const retrieved = await notificationService.getNotificationTemplateById(template.id);
      expect(retrieved).toBeDefined();
      expect(retrieved?.id).toBe(template.id);
    });

    it('should send templated notification', async () => {
      const template = await notificationService.createNotificationTemplate(
        'Verification',
        TemplateType.VERIFICATION,
        'Your code is {{code}}',
        'Verify'
      );

      const testUserId = `test-user-${Date.now()}`;
      const notification = await notificationService.sendTemplatedNotification(
        testUserId,
        template.id,
        { code: '123456' }
      );

      expect(notification).toBeDefined();
      expect(notification.userId).toBe(testUserId);
    });
  });

  describe('DSR (Data Subject Request) Functionality', () => {
    let testUserId: string;

    beforeEach(() => {
      testUserId = `dsr-test-user-${Date.now()}`;
    });

    it('should create export DSR request', async () => {
      const dsrRequest = await notificationService.createDSRRequest(
        testUserId,
        'export',
        'User requested data export'
      );

      expect(dsrRequest).toBeDefined();
      expect(dsrRequest.userId).toBe(testUserId);
      expect(dsrRequest.type).toBe('export');
      expect(dsrRequest.status).toBe('pending');
    });

    it('should process DSR export request', async () => {
      // Create some test data
      await notificationService.sendNotification(
        testUserId,
        NotificationType.EMAIL,
        'DSR Test',
        'This is for DSR testing'
      );

      await notificationService.updateNotificationPreferences(testUserId, {
        emailEnabled: true,
        pushEnabled: false
      });

      // Process export
      const exportData = await notificationService.processDSRExportRequest(testUserId);

      expect(exportData).toBeDefined();
      expect(exportData.notifications).toBeDefined();
      expect(exportData.preferences).toBeDefined();
    });
  });

  afterAll(async () => {
    // Clean up connections if needed
    console.log('Integration tests completed');
  });
});
