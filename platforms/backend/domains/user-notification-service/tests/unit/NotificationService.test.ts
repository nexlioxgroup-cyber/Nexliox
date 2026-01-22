import { NotificationServiceImpl } from '../../src/application/services/NotificationServiceImpl';
import { NotificationRepositoryImpl } from '../../src/infrastructure/repositories/NotificationRepositoryImpl';
import { NotificationPreferenceRepositoryImpl } from '../../src/infrastructure/repositories/NotificationPreferenceRepositoryImpl';
import { NotificationTemplateRepositoryImpl } from '../../src/infrastructure/repositories/NotificationTemplateRepositoryImpl';
import { NotificationType, NotificationStatus } from '../../src/domain/models/Notification';
import { NotificationTemplate, TemplateType } from '../../src/domain/models/NotificationTemplate';

describe('NotificationService', () => {
  let notificationService: NotificationServiceImpl;
  let notificationRepository: NotificationRepositoryImpl;
  let preferenceRepository: NotificationPreferenceRepositoryImpl;
  let templateRepository: NotificationTemplateRepositoryImpl;

  beforeEach(() => {
    notificationRepository = new NotificationRepositoryImpl();
    preferenceRepository = new NotificationPreferenceRepositoryImpl();
    templateRepository = new NotificationTemplateRepositoryImpl();
    
    notificationService = new NotificationServiceImpl(
      notificationRepository,
      preferenceRepository,
      templateRepository
    );
  });

  describe('sendNotification', () => {
    it('should send a notification successfully', async () => {
      const userId = 'user-123';
      const type = NotificationType.EMAIL;
      const title = 'Test Notification';
      const content = 'This is a test notification';

      const notification = await notificationService.sendNotification(
        userId,
        type,
        title,
        content
      );

      expect(notification).toBeDefined();
      expect(notification.userId).toBe(userId);
      expect(notification.type).toBe(type);
      expect(notification.title).toBe(title);
      expect(notification.content).toBe(content);
      expect(notification.status).toBe(NotificationStatus.PENDING);
    });

    it('should throw an error for invalid user ID', async () => {
      const type = NotificationType.EMAIL;
      const title = 'Test Notification';
      const content = 'This is a test notification';

      await expect(
        notificationService.sendNotification(
          '',
          type,
          title,
          content
        )
      ).rejects.toThrow('User ID is required and must be a non-empty string');
    });

    it('should throw an error when user has disabled notifications', async () => {
      const userId = 'user-123';
      const type = NotificationType.EMAIL;
      const title = 'Test Notification';
      const content = 'This is a test notification';

      // Set user preferences to disable email notifications
      await notificationService.updateNotificationPreferences(userId, {
        emailEnabled: false
      });

      await expect(
        notificationService.sendNotification(
          userId,
          type,
          title,
          content
        )
      ).rejects.toThrow('User has disabled email notifications');
    });

    it('should handle rate limiting correctly', async () => {
      const userId = 'user-123';
      const type = NotificationType.EMAIL;
      const title = 'Test Notification';
      const content = 'This is a test notification';

      // Send multiple notifications to trigger rate limiting
      const promises: Array<Promise<any>> = [];
      for (let i = 0; i < 60; i++) {
        promises.push(
          notificationService.sendNotification(
            userId,
            type,
            `${title} ${i}`,
            `${content} ${i}`
          )
        );
      }

      // At least some should fail due to rate limiting
      await expect(Promise.all(promises)).rejects.toThrow('Rate limit exceeded');
    });
  });

  describe('getNotificationsByUserId', () => {
    it('should return notifications for a user', async () => {
      const userId = 'user-123';
      
      // Create some notifications
      await notificationService.sendNotification(
        userId,
        NotificationType.EMAIL,
        'Test 1',
        'Content 1'
      );
      
      await notificationService.sendNotification(
        userId,
        NotificationType.PUSH,
        'Test 2',
        'Content 2'
      );
      
      const notifications = await notificationService.getNotificationsByUserId(userId);
      
      expect(notifications).toHaveLength(2);
      expect(notifications[0].userId).toBe(userId);
      expect(notifications[1].userId).toBe(userId);
    });

    it('should return empty array for user with no notifications', async () => {
      const userId = 'user-no-notifications';
      
      const notifications = await notificationService.getNotificationsByUserId(userId);
      
      expect(notifications).toHaveLength(0);
    });
  });

  describe('markNotificationAsRead', () => {
    it('should mark a notification as read', async () => {
      const userId = 'user-123';
      
      // Create a notification
      const notification = await notificationService.sendNotification(
        userId,
        NotificationType.EMAIL,
        'Test Notification',
        'Test Content'
      );
      
      // Mark as read
      const updatedNotification = await notificationService.markNotificationAsRead(notification.id);
      
      expect(updatedNotification.status).toBe(NotificationStatus.READ);
      expect(updatedNotification.readAt).toBeDefined();
    });

    it('should throw an error for non-existent notification', async () => {
      await expect(
        notificationService.markNotificationAsRead('non-existent-id')
      ).rejects.toThrow('Notification not found');
    });
  });

  describe('deleteNotification', () => {
    it('should delete a notification successfully', async () => {
      const userId = 'user-123';
      
      // Create a notification
      const notification = await notificationService.sendNotification(
        userId,
        NotificationType.EMAIL,
        'Test Notification',
        'Test Content'
      );
      
      // Delete the notification
      await notificationService.deleteNotification(notification.id);
      
      // Try to get the deleted notification
      const deletedNotification = await notificationService.getNotificationById(notification.id);
      
      expect(deletedNotification).toBeNull();
    });

    it('should throw an error for non-existent notification', async () => {
      await expect(
        notificationService.deleteNotification('non-existent-id')
      ).rejects.toThrow('Notification not found');
    });
  });

  describe('Notification Preferences', () => {
    it('should create notification preferences if they do not exist', async () => {
      const userId = 'user-123';
      const updates = {
        pushEnabled: false,
        emailEnabled: true,
        smsEnabled: false
      };

      const preferences = await notificationService.updateNotificationPreferences(userId, updates);
      
      expect(preferences).toBeDefined();
      expect(preferences.userId).toBe(userId);
      expect(preferences.pushEnabled).toBe(false);
      expect(preferences.emailEnabled).toBe(true);
      expect(preferences.smsEnabled).toBe(false);
    });

    it('should update existing notification preferences', async () => {
      const userId = 'user-123';
      
      // Create initial preferences
      await notificationService.updateNotificationPreferences(userId, {
        pushEnabled: true,
        emailEnabled: true,
        smsEnabled: true
      });
      
      // Update preferences
      const updatedPreferences = await notificationService.updateNotificationPreferences(userId, {
        pushEnabled: false,
        smsEnabled: false
      });
      
      expect(updatedPreferences.pushEnabled).toBe(false);
      expect(updatedPreferences.emailEnabled).toBe(true); // Should remain unchanged
      expect(updatedPreferences.smsEnabled).toBe(false);
    });

    it('should get notification preferences', async () => {
      const userId = 'user-123';
      
      // Create preferences
      await notificationService.updateNotificationPreferences(userId, {
        pushEnabled: false,
        emailEnabled: true
      });
      
      // Get preferences
      const preferences = await notificationService.getNotificationPreferences(userId);
      
      expect(preferences).toBeDefined();
      expect(preferences?.userId).toBe(userId);
      expect(preferences?.pushEnabled).toBe(false);
      expect(preferences?.emailEnabled).toBe(true);
    });
  });

  describe('Notification Templates', () => {
    it('should create a notification template successfully', async () => {
      const name = 'Welcome Template';
      const type = TemplateType.WELCOME;
      const subject = 'Welcome to our platform';
      const content = 'Hello {{name}}, welcome to our platform!';

      const template = await notificationService.createNotificationTemplate(
        name,
        type,
        content,
        subject
      );
      
      expect(template).toBeDefined();
      expect(template.name).toBe(name);
      expect(template.type).toBe(type);
      expect(template.subject).toBe(subject);
      expect(template.content).toBe(content);
      expect(template.variables).toContain('name');
    });

    it('should get a notification template by ID', async () => {
      const name = 'Welcome Template';
      const type = TemplateType.WELCOME;
      const subject = 'Welcome to our platform';
      const content = 'Hello {{name}}, welcome to our platform!';

      const createdTemplate = await notificationService.createNotificationTemplate(
        name,
        type,
        content,
        subject
      );
      
      const retrievedTemplate = await notificationService.getNotificationTemplateById(createdTemplate.id);
      
      expect(retrievedTemplate).toBeDefined();
      expect(retrievedTemplate?.id).toBe(createdTemplate.id);
      expect(retrievedTemplate?.name).toBe(name);
    });

    it('should send a templated notification successfully', async () => {
      const userId = 'user-123';
      
      // Create a template
      const template = await notificationService.createNotificationTemplate(
        'Welcome Template',
        TemplateType.WELCOME,
        'Hello {{name}}, welcome to our platform!',
        'Welcome {{name}}'
      );
      
      // Send templated notification
      const notification = await notificationService.sendTemplatedNotification(
        userId,
        template.id,
        { name: 'John Doe' }
      );
      
      expect(notification).toBeDefined();
      expect(notification.userId).toBe(userId);
      expect(notification.title).toBe('Welcome John Doe');
      expect(notification.content).toBe('Hello John Doe, welcome to our platform!');
    });

    it('should throw an error for missing template variables', async () => {
      const userId = 'user-123';
      
      // Create a template with required variables
      const template = await notificationService.createNotificationTemplate(
        'Welcome Template',
        TemplateType.WELCOME,
        'Hello {{name}}, welcome to our platform!',
        'Welcome'
      );
      
      // Try to send without required variables
      await expect(
        notificationService.sendTemplatedNotification(
          userId,
          template.id,
          { email: 'test@example.com' } // Missing 'name' variable
        )
      ).rejects.toThrow('Missing required variable: name');
    });
  });

  describe('DSR Management', () => {
    it('should create a DSR request successfully', async () => {
      const userId = 'user-123';
      const type = 'export';
      
      const dsrRequest = await notificationService.createDSRRequest(userId, type);
      
      expect(dsrRequest).toBeDefined();
      expect(dsrRequest.userId).toBe(userId);
      expect(dsrRequest.type).toBe(type);
      expect(dsrRequest.status).toBe('pending');
    });

    it('should process DSR export request successfully', async () => {
      const userId = 'user-123';
      
      const exportData = await notificationService.processDSRExportRequest(userId);
      
      expect(exportData).toBeDefined();
      expect(exportData.userId).toBe(userId);
    });

    it('should process DSR deletion request successfully', async () => {
      const userId = 'user-123';
      
      const result = await notificationService.processDSRDeletionRequest(userId);
      
      expect(result).toBe(true);
    });

    it('should process DSR correction request successfully', async () => {
      const userId = 'user-123';
      const corrections = {
        preferences: {
          pushEnabled: false,
          emailEnabled: true
        }
      };
      
      const result = await notificationService.processDSRCorrectionRequest(userId, corrections);
      
      expect(result).toBe(true);
    });
  });

  describe('Advanced Features', () => {
    it('should handle deduplication correctly', async () => {
      const userId = 'user-123';
      const type = NotificationType.EMAIL;
      const title = 'Test Notification';
      const content = 'This is a test notification';
      const dedupeKey = 'duplicate-key';

      // Send first notification
      const notification1 = await notificationService.sendNotification(
        userId,
        type,
        title,
        content,
        0,
        undefined,
        undefined,
        undefined,
        dedupeKey
      );

      // Try to send duplicate notification
      await expect(
        notificationService.sendNotification(
          userId,
          type,
          title,
          content,
          0,
          undefined,
          undefined,
          undefined,
          dedupeKey
        )
      ).rejects.toThrow('Duplicate notification detected');
    });

    it('should handle do not disturb settings', async () => {
      const userId = 'user-123';
      const type = NotificationType.EMAIL;
      const title = 'Test Notification';
      const content = 'This is a test notification';

      // Set DND preferences
      await notificationService.updateNotificationPreferences(userId, {
        emailEnabled: true,
        metadata: {
          dndWindows: [{ start: '09:00', end: '17:00' }],
          dndDelayPreference: 'discard'
        }
      });

      // Try to send notification during DND window (mocked as always in DND)
      await expect(
        notificationService.sendNotification(
          userId,
          type,
          title,
          content
        )
      ).rejects.toThrow('Notification discarded due to DND settings');
    });
  });
});