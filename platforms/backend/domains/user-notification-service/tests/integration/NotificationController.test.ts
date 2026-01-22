import { FastifyInstance } from 'fastify';
import { buildApp } from '../../src/main';
import { NotificationType } from '../../src/domain/models/Notification';
import { TemplateType } from '../../src/domain/models/NotificationTemplate';

describe('NotificationController Integration', () => {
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

  describe('POST /notifications', () => {
    it('should send a notification successfully', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/notifications',
        headers: {
          authorization: 'Bearer mock-jwt-token'
        },
        payload: {
          userId: 'user-123',
          type: NotificationType.EMAIL,
          title: 'Test Notification',
          content: 'This is a test notification'
        }
      });

      expect(response.statusCode).toBe(201);
      expect(response.json()).toHaveProperty('notification');
    });

    it('should return 400 for invalid request', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/notifications',
        headers: {
          authorization: 'Bearer mock-jwt-token'
        },
        payload: {
          // Missing required fields
          title: 'Test Notification'
        }
      });

      expect(response.statusCode).toBe(400);
    });
  });

  describe('GET /notifications', () => {
    it('should get user notifications', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/notifications',
        headers: {
          authorization: 'Bearer mock-jwt-token'
        }
      });

      expect(response.statusCode).toBe(200);
      expect(response.json()).toHaveProperty('notifications');
    });
  });

  describe('GET /notifications/:id', () => {
    it('should get a notification by ID', async () => {
      // First create a notification
      const createResponse = await app.inject({
        method: 'POST',
        url: '/notifications',
        headers: {
          authorization: 'Bearer mock-jwt-token'
        },
        payload: {
          userId: 'user-123',
          type: NotificationType.EMAIL,
          title: 'Test Notification',
          content: 'This is a test notification'
        }
      });

      const createdNotification = createResponse.json().notification;
      
      // Then get it by ID
      const response = await app.inject({
        method: 'GET',
        url: `/notifications/${createdNotification.id}`,
        headers: {
          authorization: 'Bearer mock-jwt-token'
        }
      });

      expect(response.statusCode).toBe(200);
      expect(response.json()).toHaveProperty('notification');
      expect(response.json().notification.id).toBe(createdNotification.id);
    });

    it('should return 404 for non-existent notification', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/notifications/non-existent-id',
        headers: {
          authorization: 'Bearer mock-jwt-token'
        }
      });

      expect(response.statusCode).toBe(404);
    });
  });

  describe('PUT /notifications/:id/read', () => {
    it('should mark a notification as read', async () => {
      // First create a notification
      const createResponse = await app.inject({
        method: 'POST',
        url: '/notifications',
        headers: {
          authorization: 'Bearer mock-jwt-token'
        },
        payload: {
          userId: 'user-123',
          type: NotificationType.EMAIL,
          title: 'Test Notification',
          content: 'This is a test notification'
        }
      });

      const createdNotification = createResponse.json().notification;
      
      // Then mark it as read
      const response = await app.inject({
        method: 'PUT',
        url: `/notifications/${createdNotification.id}/read`,
        headers: {
          authorization: 'Bearer mock-jwt-token'
        }
      });

      expect(response.statusCode).toBe(200);
      expect(response.json().notification.status).toBe('read');
    });
  });

  describe('DELETE /notifications/:id', () => {
    it('should delete a notification', async () => {
      // First create a notification
      const createResponse = await app.inject({
        method: 'POST',
        url: '/notifications',
        headers: {
          authorization: 'Bearer mock-jwt-token'
        },
        payload: {
          userId: 'user-123',
          type: NotificationType.EMAIL,
          title: 'Test Notification',
          content: 'This is a test notification'
        }
      });

      const createdNotification = createResponse.json().notification;
      
      // Then delete it
      const response = await app.inject({
        method: 'DELETE',
        url: `/notifications/${createdNotification.id}`,
        headers: {
          authorization: 'Bearer mock-jwt-token'
        }
      });

      expect(response.statusCode).toBe(200);
    });
  });

  describe('GET /notifications/preferences', () => {
    it('should get notification preferences', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/notifications/preferences',
        headers: {
          authorization: 'Bearer mock-jwt-token'
        }
      });

      expect(response.statusCode).toBe(200);
      expect(response.json()).toHaveProperty('preferences');
    });
  });

  describe('PUT /notifications/preferences', () => {
    it('should update notification preferences', async () => {
      const response = await app.inject({
        method: 'PUT',
        url: '/notifications/preferences',
        headers: {
          authorization: 'Bearer mock-jwt-token'
        },
        payload: {
          pushEnabled: false,
          emailEnabled: true,
          smsEnabled: true
        }
      });

      expect(response.statusCode).toBe(200);
      expect(response.json().preferences.pushEnabled).toBe(false);
      expect(response.json().preferences.emailEnabled).toBe(true);
      expect(response.json().preferences.smsEnabled).toBe(true);
    });
  });

  describe('POST /notifications/templates', () => {
    it('should create a notification template', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/notifications/templates',
        headers: {
          authorization: 'Bearer mock-jwt-token'
        },
        payload: {
          name: 'Test Template',
          type: TemplateType.WELCOME,
          subject: 'Welcome {{name}}',
          content: 'Hello {{name}}, welcome to our platform!'
        }
      });

      expect(response.statusCode).toBe(201);
      expect(response.json()).toHaveProperty('template');
      expect(response.json().template.name).toBe('Test Template');
    });
  });

  describe('GET /notifications/templates', () => {
    it('should get notification templates', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/notifications/templates',
        headers: {
          authorization: 'Bearer mock-jwt-token'
        }
      });

      expect(response.statusCode).toBe(200);
      expect(response.json()).toHaveProperty('templates');
    });
  });

  describe('GET /notifications/templates/:id', () => {
    it('should get a notification template by ID', async () => {
      // First create a template
      const createResponse = await app.inject({
        method: 'POST',
        url: '/notifications/templates',
        headers: {
          authorization: 'Bearer mock-jwt-token'
        },
        payload: {
          name: 'Test Template',
          type: TemplateType.WELCOME,
          subject: 'Welcome {{name}}',
          content: 'Hello {{name}}, welcome to our platform!'
        }
      });

      const createdTemplate = createResponse.json().template;
      
      // Then get it by ID
      const response = await app.inject({
        method: 'GET',
        url: `/notifications/templates/${createdTemplate.id}`,
        headers: {
          authorization: 'Bearer mock-jwt-token'
        }
      });

      expect(response.statusCode).toBe(200);
      expect(response.json()).toHaveProperty('template');
      expect(response.json().template.id).toBe(createdTemplate.id);
    });
  });

  describe('PUT /notifications/templates/:id', () => {
    it('should update a notification template', async () => {
      // First create a template
      const createResponse = await app.inject({
        method: 'POST',
        url: '/notifications/templates',
        headers: {
          authorization: 'Bearer mock-jwt-token'
        },
        payload: {
          name: 'Test Template',
          type: TemplateType.WELCOME,
          subject: 'Welcome {{name}}',
          content: 'Hello {{name}}, welcome to our platform!'
        }
      });

      const createdTemplate = createResponse.json().template;
      
      // Then update it
      const response = await app.inject({
        method: 'PUT',
        url: `/notifications/templates/${createdTemplate.id}`,
        headers: {
          authorization: 'Bearer mock-jwt-token'
        },
        payload: {
          name: 'Updated Template',
          type: TemplateType.PASSWORD_RESET,
          subject: 'Password Reset {{name}}',
          content: 'Hello {{name}}, you requested a password reset.'
        }
      });

      expect(response.statusCode).toBe(200);
      expect(response.json().template.name).toBe('Updated Template');
      expect(response.json().template.type).toBe(TemplateType.PASSWORD_RESET);
    });
  });

  describe('DELETE /notifications/templates/:id', () => {
    it('should delete a notification template', async () => {
      // First create a template
      const createResponse = await app.inject({
        method: 'POST',
        url: '/notifications/templates',
        headers: {
          authorization: 'Bearer mock-jwt-token'
        },
        payload: {
          name: 'Test Template',
          type: TemplateType.WELCOME,
          subject: 'Welcome {{name}}',
          content: 'Hello {{name}}, welcome to our platform!'
        }
      });

      const createdTemplate = createResponse.json().template;
      
      // Then delete it
      const response = await app.inject({
        method: 'DELETE',
        url: `/notifications/templates/${createdTemplate.id}`,
        headers: {
          authorization: 'Bearer mock-jwt-token'
        }
      });

      expect(response.statusCode).toBe(200);
    });
  });

  describe('POST /notifications/templates/send', () => {
    it('should send a templated notification', async () => {
      // First create a template
      const createResponse = await app.inject({
        method: 'POST',
        url: '/notifications/templates',
        headers: {
          authorization: 'Bearer mock-jwt-token'
        },
        payload: {
          name: 'Test Template',
          type: TemplateType.WELCOME,
          subject: 'Welcome {{name}}',
          content: 'Hello {{name}}, welcome to our platform!'
        }
      });

      const createdTemplate = createResponse.json().template;
      
      // Then send a notification using the template
      const response = await app.inject({
        method: 'POST',
        url: '/notifications/templates/send',
        headers: {
          authorization: 'Bearer mock-jwt-token'
        },
        payload: {
          templateId: createdTemplate.id,
          variables: { name: 'John Doe' }
        }
      });

      expect(response.statusCode).toBe(201);
      expect(response.json()).toHaveProperty('notification');
    });
  });
});