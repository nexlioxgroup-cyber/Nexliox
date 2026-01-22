import { FastifyInstance } from 'fastify';
import { buildApp } from '../../src/main';
import { NotificationType, NotificationStatus } from '../../src/domain/models/Notification';
import { TemplateType } from '../../src/domain/models/NotificationTemplate';

describe('NotificationService End-to-End', () => {
  let app: FastifyInstance;
  let serverUrl: string;

  beforeAll(async () => {
    // Build the app
    app = await buildApp();
    
    // Start the server on a random port
    await app.listen({ port: 0, host: '127.0.0.1' });
    
    // Get the server address
    const address = app.server.address();
    if (typeof address === 'object' && address !== null) {
      serverUrl = `http://127.0.0.1:${(address as any).port}`;
    }
  });

  afterAll(async () => {
    await app.close();
  });

  describe('Complete Notification Flow', () => {
    it('should handle the complete notification lifecycle', async () => {
      const userId = 'e2e-user-123';
      
      // 1. Create notification preferences
      const preferencesResponse = await app.inject({
        method: 'PUT',
        url: '/notifications/preferences',
        headers: {
          authorization: 'Bearer mock-jwt-token'
        },
        payload: {
          pushEnabled: true,
          emailEnabled: true,
          smsEnabled: false
        }
      });

      expect(preferencesResponse.statusCode).toBe(200);
      
      // 2. Create a notification template
      const templateResponse = await app.inject({
        method: 'POST',
        url: '/notifications/templates',
        headers: {
          authorization: 'Bearer mock-jwt-token'
        },
        payload: {
          name: 'Welcome Template',
          type: TemplateType.WELCOME,
          subject: 'Welcome {{name}}',
          content: 'Hello {{name}}, welcome to our platform! We are excited to have you on board.'
        }
      });

      expect(templateResponse.statusCode).toBe(201);
      const template = templateResponse.json().template;
      
      // 3. Send a templated notification
      const sendTemplateResponse = await app.inject({
        method: 'POST',
        url: '/notifications/templates/send',
        headers: {
          authorization: 'Bearer mock-jwt-token'
        },
        payload: {
          templateId: template.id,
          variables: { name: 'John Doe' }
        }
      });

      expect(sendTemplateResponse.statusCode).toBe(201);
      const notification = sendTemplateResponse.json().notification;
      
      // 4. Get user notifications
      const getNotificationsResponse = await app.inject({
        method: 'GET',
        url: '/notifications',
        headers: {
          authorization: 'Bearer mock-jwt-token'
        }
      });

      expect(getNotificationsResponse.statusCode).toBe(200);
      const notifications = getNotificationsResponse.json().notifications;
      expect(notifications).toHaveLength(1);
      expect(notifications[0].id).toBe(notification.id);
      
      // 5. Mark notification as read
      const markReadResponse = await app.inject({
        method: 'PUT',
        url: `/notifications/${notification.id}/read`,
        headers: {
          authorization: 'Bearer mock-jwt-token'
        }
      });

      expect(markReadResponse.statusCode).toBe(200);
      const updatedNotification = markReadResponse.json().notification;
      expect(updatedNotification.status).toBe(NotificationStatus.READ);
      expect(updatedNotification.readAt).toBeDefined();
      
      // 6. Get notification by ID
      const getNotificationResponse = await app.inject({
        method: 'GET',
        url: `/notifications/${notification.id}`,
        headers: {
          authorization: 'Bearer mock-jwt-token'
        }
      });

      expect(getNotificationResponse.statusCode).toBe(200);
      const retrievedNotification = getNotificationResponse.json().notification;
      expect(retrievedNotification.id).toBe(notification.id);
      expect(retrievedNotification.status).toBe(NotificationStatus.READ);
      
      // 7. Delete the notification
      const deleteResponse = await app.inject({
        method: 'DELETE',
        url: `/notifications/${notification.id}`,
        headers: {
          authorization: 'Bearer mock-jwt-token'
        }
      });

      expect(deleteResponse.statusCode).toBe(200);
      
      // 8. Verify notification is deleted
      const getDeletedNotificationResponse = await app.inject({
        method: 'GET',
        url: `/notifications/${notification.id}`,
        headers: {
          authorization: 'Bearer mock-jwt-token'
        }
      });

      expect(getDeletedNotificationResponse.statusCode).toBe(404);
    });
  });

  describe('DSR Complete Flow', () => {
    it('should handle the complete DSR lifecycle', async () => {
      const userId = 'e2e-dsr-user-123';
      
      // 1. Create a DSR request
      const createDsrResponse = await app.inject({
        method: 'POST',
        url: '/dsr/request',
        headers: {
          authorization: 'Bearer mock-jwt-token'
        },
        payload: {
          type: 'export',
          reason: 'User request for data export'
        }
      });

      expect(createDsrResponse.statusCode).toBe(201);
      const dsrRequest = createDsrResponse.json().dsrRequest;
      
      // 2. Process DSR export
      const exportResponse = await app.inject({
        method: 'POST',
        url: '/dsr/export',
        headers: {
          authorization: 'Bearer mock-jwt-token'
        }
      });

      expect(exportResponse.statusCode).toBe(200);
      expect(exportResponse.json()).toHaveProperty('exportData');
      
      // 3. Process DSR correction
      const correctionResponse = await app.inject({
        method: 'POST',
        url: '/dsr/correct',
        headers: {
          authorization: 'Bearer mock-jwt-token'
        },
        payload: {
          corrections: {
            preferences: {
              pushEnabled: false,
              emailEnabled: true
            }
          }
        }
      });

      expect(correctionResponse.statusCode).toBe(200);
      expect(correctionResponse.json().success).toBe(true);
      
      // 4. Process DSR deletion
      const deletionResponse = await app.inject({
        method: 'POST',
        url: '/dsr/delete',
        headers: {
          authorization: 'Bearer mock-jwt-token'
        },
        payload: {
          reason: 'User request for data deletion'
        }
      });

      expect(deletionResponse.statusCode).toBe(200);
      expect(deletionResponse.json().success).toBe(true);
    });
  });

  describe('Rate Limiting and Deduplication', () => {
    it('should handle rate limiting and deduplication correctly', async () => {
      const userId = 'e2e-rate-limit-user';
      
      // Send multiple notifications quickly to test rate limiting
      const sendPromises: Array<Promise<any>> = [];
      for (let i = 0; i < 10; i++) {
        sendPromises.push(
          (async () => {
            return await app.inject({
              method: 'POST',
              url: '/notifications',
              headers: {
                authorization: 'Bearer mock-jwt-token'
              },
              payload: {
                userId: userId,
                type: NotificationType.EMAIL,
                title: `Test Notification ${i}`,
                content: `This is test notification ${i}`
              }
            });
          })()
        );
      }
      
      const responses = await Promise.all(sendPromises);
      
      // Some requests should succeed, others might be rate limited
      const successfulResponses = responses.filter((r: any) => r && r.statusCode === 201);
      const rateLimitedResponses = responses.filter((r: any) => r && r.statusCode === 429);
      
      expect(successfulResponses.length).toBeGreaterThan(0);
      
      // Test deduplication with same dedupe key
      const dedupeKey = 'duplicate-test-key';
      
      // Send first notification
      const firstResponse = await app.inject({
        method: 'POST',
        url: '/notifications',
        headers: {
          authorization: 'Bearer mock-jwt-token'
        },
        payload: {
          userId: userId,
          type: NotificationType.EMAIL,
          title: 'Deduplication Test',
          content: 'This notification should be deduplicated',
          dedupeKey: dedupeKey
        }
      });
      
      expect(firstResponse.statusCode).toBe(201);
      
      // Send second notification with same dedupe key
      const secondResponse = await app.inject({
        method: 'POST',
        url: '/notifications',
        headers: {
          authorization: 'Bearer mock-jwt-token'
        },
        payload: {
          userId: userId,
          type: NotificationType.EMAIL,
          title: 'Deduplication Test Duplicate',
          content: 'This notification should be deduplicated',
          dedupeKey: dedupeKey
        }
      });
      
      // Second notification should be rejected as duplicate
      expect(secondResponse.statusCode).toBe(409);
    });
  });

  describe('Template Management', () => {
    it('should manage notification templates correctly', async () => {
      const templateData = {
        name: 'Test Template',
        type: TemplateType.TRANSACTIONAL,
        subject: 'Test Subject {{variable}}',
        content: 'Test Content {{variable}}'
      };
      
      // Create a template
      const createResponse = await app.inject({
        method: 'POST',
        url: '/notifications/templates',
        headers: {
          authorization: 'Bearer mock-jwt-token'
        },
        payload: templateData
      });
      
      expect(createResponse.statusCode).toBe(201);
      const createdTemplate = createResponse.json().template;
      expect(createdTemplate.name).toBe(templateData.name);
      expect(createdTemplate.type).toBe(templateData.type);
      
      // Get all templates
      const getAllResponse = await app.inject({
        method: 'GET',
        url: '/notifications/templates',
        headers: {
          authorization: 'Bearer mock-jwt-token'
        }
      });
      
      expect(getAllResponse.statusCode).toBe(200);
      const templates = getAllResponse.json().templates;
      expect(templates).toHaveLength(1);
      expect(templates[0].id).toBe(createdTemplate.id);
      
      // Get template by ID
      const getByIdResponse = await app.inject({
        method: 'GET',
        url: `/notifications/templates/${createdTemplate.id}`,
        headers: {
          authorization: 'Bearer mock-jwt-token'
        }
      });
      
      expect(getByIdResponse.statusCode).toBe(200);
      const retrievedTemplate = getByIdResponse.json().template;
      expect(retrievedTemplate.id).toBe(createdTemplate.id);
      
      // Update template
      const updateData = {
        name: 'Updated Template',
        type: TemplateType.PASSWORD_RESET,
        subject: 'Updated Subject {{variable}}',
        content: 'Updated Content {{variable}}'
      };
      
      const updateResponse = await app.inject({
        method: 'PUT',
        url: `/notifications/templates/${createdTemplate.id}`,
        headers: {
          authorization: 'Bearer mock-jwt-token'
        },
        payload: updateData
      });
      
      expect(updateResponse.statusCode).toBe(200);
      const updatedTemplate = updateResponse.json().template;
      expect(updatedTemplate.name).toBe(updateData.name);
      expect(updatedTemplate.type).toBe(updateData.type);
      
      // Delete template
      const deleteResponse = await app.inject({
        method: 'DELETE',
        url: `/notifications/templates/${createdTemplate.id}`,
        headers: {
          authorization: 'Bearer mock-jwt-token'
        }
      });
      
      expect(deleteResponse.statusCode).toBe(200);
      
      // Verify template is deleted
      const getDeletedResponse = await app.inject({
        method: 'GET',
        url: `/notifications/templates/${createdTemplate.id}`,
        headers: {
          authorization: 'Bearer mock-jwt-token'
        }
      });
      
      expect(getDeletedResponse.statusCode).toBe(404);
    });
  });
});