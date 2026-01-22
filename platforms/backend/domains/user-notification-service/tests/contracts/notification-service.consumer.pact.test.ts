/**
 * User Notification Service - Consumer Contract Test
 * 
 * Tests the user-notification-service API contracts
 * from consumer perspective using Pact.
 */

import { PactV4, MatchersV3, SpecificationVersion } from '@pact-foundation/pact';
import path from 'path';
import { NotificationServiceClient } from '../../src/clients/notification-service.client';

const { like, regex, eachLike, string, integer, boolean, uuid, datetime } = MatchersV3;

describe('User Notification Service Consumer Contract', () => {
  const pact = new PactV4({
    consumer: 'social-feed-service',
    provider: 'user-notification-service',
    spec: SpecificationVersion.SPECIFICATION_VERSION_V4,
    logLevel: 'warn',
    dir: path.resolve(__dirname, '../../../pacts'),
  });

  describe('Send Notification', () => {
    it('should send a notification to a user', async () => {
      await pact
        .addInteraction()
        .given('user exists and accepts notifications')
        .uponReceiving('a request to send a notification')
        .withRequest('POST', '/api/v1/notifications/send', (builder) => {
          builder
            .headers({
              'Content-Type': 'application/json',
              'Authorization': regex(/^Bearer .+/, 'Bearer eyJhbGciOiJIUzI1NiJ9.service'),
              'X-Service-Name': string('social-feed-service'),
            })
            .jsonBody({
              userId: uuid('123e4567-e89b-12d3-a456-426614174000'),
              type: string('like'),
              title: string('New like on your post'),
              body: string('John Doe liked your post'),
              data: {
                postId: uuid('223e4567-e89b-12d3-a456-426614174001'),
                actorId: uuid('323e4567-e89b-12d3-a456-426614174002'),
              },
              priority: string('normal'),
            });
        })
        .willRespondWith(202, (builder) => {
          builder
            .headers({
              'Content-Type': 'application/json',
            })
            .jsonBody({
              success: boolean(true),
              data: {
                notificationId: uuid(),
                status: string('queued'),
                channels: eachLike(string('push')),
              },
            });
        })
        .executeTest(async (mockServer) => {
          const client = new NotificationServiceClient(mockServer.url);
          const result = await client.send({
            userId: '123e4567-e89b-12d3-a456-426614174000',
            type: 'like',
            title: 'New like on your post',
            body: 'John Doe liked your post',
            data: {
              postId: '223e4567-e89b-12d3-a456-426614174001',
              actorId: '323e4567-e89b-12d3-a456-426614174002',
            },
            priority: 'normal',
          });

          expect(result.success).toBe(true);
          expect(result.data.notificationId).toBeDefined();
        });
    });

    it('should send batch notifications', async () => {
      await pact
        .addInteraction()
        .given('multiple users exist and accept notifications')
        .uponReceiving('a request to send batch notifications')
        .withRequest('POST', '/api/v1/notifications/batch', (builder) => {
          builder
            .headers({
              'Content-Type': 'application/json',
              'Authorization': regex(/^Bearer .+/, 'Bearer eyJhbGciOiJIUzI1NiJ9.service'),
              'X-Service-Name': string('social-feed-service'),
            })
            .jsonBody({
              notifications: eachLike({
                userId: uuid('123e4567-e89b-12d3-a456-426614174000'),
                type: string('mention'),
                title: string('You were mentioned'),
                body: string('Jane mentioned you in a post'),
              }),
            });
        })
        .willRespondWith(202, (builder) => {
          builder
            .headers({
              'Content-Type': 'application/json',
            })
            .jsonBody({
              success: boolean(true),
              data: {
                batchId: uuid(),
                queued: integer(10),
                failed: integer(0),
              },
            });
        })
        .executeTest(async (mockServer) => {
          const client = new NotificationServiceClient(mockServer.url);
          const result = await client.sendBatch([
            {
              userId: '123e4567-e89b-12d3-a456-426614174000',
              type: 'mention',
              title: 'You were mentioned',
              body: 'Jane mentioned you in a post',
            },
          ]);

          expect(result.success).toBe(true);
          expect(result.data.queued).toBeGreaterThan(0);
        });
    });
  });

  describe('Get Notifications', () => {
    it('should get user notifications', async () => {
      await pact
        .addInteraction()
        .given('user has notifications')
        .uponReceiving('a request to get user notifications')
        .withRequest('GET', '/api/v1/notifications', (builder) => {
          builder
            .headers({
              'Authorization': regex(/^Bearer .+/, 'Bearer eyJhbGciOiJIUzI1NiJ9.user'),
            })
            .query({
              limit: '20',
              unreadOnly: 'false',
            });
        })
        .willRespondWith(200, (builder) => {
          builder
            .headers({
              'Content-Type': 'application/json',
            })
            .jsonBody({
              success: boolean(true),
              data: {
                notifications: eachLike({
                  id: uuid(),
                  type: string('like'),
                  title: string('New like'),
                  body: string('Someone liked your post'),
                  read: boolean(false),
                  data: like({
                    postId: uuid(),
                  }),
                  createdAt: datetime("yyyy-MM-dd'T'HH:mm:ss.SSS'Z'", '2024-01-15T10:30:00.000Z'),
                }),
                unreadCount: integer(5),
                pagination: {
                  nextCursor: string('cursor123'),
                  hasMore: boolean(true),
                },
              },
            });
        })
        .executeTest(async (mockServer) => {
          const client = new NotificationServiceClient(mockServer.url);
          const result = await client.getNotifications({ limit: 20 });

          expect(result.success).toBe(true);
          expect(result.data.notifications.length).toBeGreaterThan(0);
        });
    });
  });

  describe('Mark as Read', () => {
    it('should mark notification as read', async () => {
      const notificationId = '123e4567-e89b-12d3-a456-426614174000';

      await pact
        .addInteraction()
        .given('unread notification exists')
        .uponReceiving('a request to mark notification as read')
        .withRequest('PATCH', `/api/v1/notifications/${notificationId}/read`, (builder) => {
          builder
            .headers({
              'Authorization': regex(/^Bearer .+/, 'Bearer eyJhbGciOiJIUzI1NiJ9.user'),
            });
        })
        .willRespondWith(200, (builder) => {
          builder
            .headers({
              'Content-Type': 'application/json',
            })
            .jsonBody({
              success: boolean(true),
              data: {
                id: uuid(notificationId),
                read: boolean(true),
                readAt: datetime("yyyy-MM-dd'T'HH:mm:ss.SSS'Z'"),
              },
            });
        })
        .executeTest(async (mockServer) => {
          const client = new NotificationServiceClient(mockServer.url);
          const result = await client.markAsRead(notificationId);

          expect(result.success).toBe(true);
          expect(result.data.read).toBe(true);
        });
    });

    it('should mark all notifications as read', async () => {
      await pact
        .addInteraction()
        .given('user has unread notifications')
        .uponReceiving('a request to mark all notifications as read')
        .withRequest('POST', '/api/v1/notifications/read-all', (builder) => {
          builder
            .headers({
              'Authorization': regex(/^Bearer .+/, 'Bearer eyJhbGciOiJIUzI1NiJ9.user'),
            });
        })
        .willRespondWith(200, (builder) => {
          builder
            .headers({
              'Content-Type': 'application/json',
            })
            .jsonBody({
              success: boolean(true),
              data: {
                markedCount: integer(5),
              },
            });
        })
        .executeTest(async (mockServer) => {
          const client = new NotificationServiceClient(mockServer.url);
          const result = await client.markAllAsRead();

          expect(result.success).toBe(true);
          expect(result.data.markedCount).toBeGreaterThan(0);
        });
    });
  });

  describe('Notification Preferences', () => {
    it('should get notification preferences', async () => {
      await pact
        .addInteraction()
        .given('user has notification preferences')
        .uponReceiving('a request to get notification preferences')
        .withRequest('GET', '/api/v1/notifications/preferences', (builder) => {
          builder
            .headers({
              'Authorization': regex(/^Bearer .+/, 'Bearer eyJhbGciOiJIUzI1NiJ9.user'),
            });
        })
        .willRespondWith(200, (builder) => {
          builder
            .headers({
              'Content-Type': 'application/json',
            })
            .jsonBody({
              success: boolean(true),
              data: {
                channels: {
                  push: boolean(true),
                  email: boolean(true),
                  sms: boolean(false),
                  inApp: boolean(true),
                },
                types: {
                  likes: boolean(true),
                  comments: boolean(true),
                  mentions: boolean(true),
                  follows: boolean(true),
                  messages: boolean(true),
                  marketing: boolean(false),
                },
                quietHours: {
                  enabled: boolean(true),
                  startTime: string('22:00'),
                  endTime: string('08:00'),
                  timezone: string('America/New_York'),
                },
              },
            });
        })
        .executeTest(async (mockServer) => {
          const client = new NotificationServiceClient(mockServer.url);
          const result = await client.getPreferences();

          expect(result.success).toBe(true);
          expect(result.data.channels).toBeDefined();
        });
    });

    it('should update notification preferences', async () => {
      await pact
        .addInteraction()
        .given('user has notification preferences')
        .uponReceiving('a request to update notification preferences')
        .withRequest('PATCH', '/api/v1/notifications/preferences', (builder) => {
          builder
            .headers({
              'Content-Type': 'application/json',
              'Authorization': regex(/^Bearer .+/, 'Bearer eyJhbGciOiJIUzI1NiJ9.user'),
            })
            .jsonBody({
              channels: {
                email: boolean(false),
              },
              types: {
                marketing: boolean(false),
              },
            });
        })
        .willRespondWith(200, (builder) => {
          builder
            .headers({
              'Content-Type': 'application/json',
            })
            .jsonBody({
              success: boolean(true),
              message: string('Preferences updated successfully'),
            });
        })
        .executeTest(async (mockServer) => {
          const client = new NotificationServiceClient(mockServer.url);
          const result = await client.updatePreferences({
            channels: { email: false },
            types: { marketing: false },
          });

          expect(result.success).toBe(true);
        });
    });
  });

  describe('Push Token Registration', () => {
    it('should register push token', async () => {
      await pact
        .addInteraction()
        .given('user is authenticated')
        .uponReceiving('a request to register push token')
        .withRequest('POST', '/api/v1/notifications/push-tokens', (builder) => {
          builder
            .headers({
              'Content-Type': 'application/json',
              'Authorization': regex(/^Bearer .+/, 'Bearer eyJhbGciOiJIUzI1NiJ9.user'),
            })
            .jsonBody({
              token: string('fcm_token_abc123xyz'),
              platform: string('android'),
              deviceId: string('device-uuid-123'),
            });
        })
        .willRespondWith(201, (builder) => {
          builder
            .headers({
              'Content-Type': 'application/json',
            })
            .jsonBody({
              success: boolean(true),
              data: {
                id: uuid(),
                platform: string('android'),
                createdAt: datetime("yyyy-MM-dd'T'HH:mm:ss.SSS'Z'"),
              },
            });
        })
        .executeTest(async (mockServer) => {
          const client = new NotificationServiceClient(mockServer.url);
          const result = await client.registerPushToken({
            token: 'fcm_token_abc123xyz',
            platform: 'android',
            deviceId: 'device-uuid-123',
          });

          expect(result.success).toBe(true);
        });
    });
  });
});
