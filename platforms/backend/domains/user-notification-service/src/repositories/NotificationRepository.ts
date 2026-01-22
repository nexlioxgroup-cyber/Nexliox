import { Pool } from 'pg';
import { config } from '../config';
import { logger } from '../utils/logger';
import { Notification, UserNotificationPreference, PushSubscription, NotificationTemplate } from '../models';

export class NotificationRepository {
  private pool: Pool;

  constructor() {
    this.pool = new Pool({
      connectionString: config.DATABASE_URL,
      ssl: config.DATABASE_SSL ? { rejectUnauthorized: false } : false,
    });

    // Test the connection
    this.pool.on('connect', () => {
      logger.info('Connected to PostgreSQL database');
    });

    this.pool.on('error', (err) => {
      logger.error('Database connection error', err);
    });
  }

  async createNotification(notificationData: Omit<Notification, 'id' | 'isRead' | 'isDelivered' | 'isPushed' | 'createdAt' | 'updatedAt'>): Promise<Notification> {
    const client = await this.pool.connect();
    try {
      const query = `
        INSERT INTO notifications (id, user_id, user_persona_id, title, body, type, category, priority, data, is_read, is_delivered, is_pushed, delivery_methods, scheduled_at, expires_at, action_url, created_at, updated_at)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, false, false, false, $10, $11, $12, $13, NOW(), NOW())
        RETURNING id, user_id as "userId", user_persona_id as "userPersonaId", title, body, type, category, priority, data, is_read as "isRead", is_delivered as "isDelivered", is_pushed as "isPushed", delivery_methods as "deliveryMethods", scheduled_at as "scheduledAt", expires_at as "expiresAt", action_url as "actionUrl", created_at as "createdAt", updated_at as "updatedAt"
      `;
      const values = [
        require('uuid').v4(),
        notificationData.userId,
        notificationData.userPersonaId,
        notificationData.title,
        notificationData.body,
        notificationData.type,
        notificationData.category,
        notificationData.priority,
        JSON.stringify(notificationData.data || {}),
        JSON.stringify(notificationData.deliveryMethods),
        notificationData.scheduledAt || null,
        notificationData.expiresAt || null,
        notificationData.actionUrl || null
      ];

      const result = await client.query(query, values);
      return {
        ...result.rows[0],
        data: JSON.parse(result.rows[0].data),
        deliveryMethods: JSON.parse(result.rows[0].deliveryMethods)
      };
    } finally {
      client.release();
    }
  }

  async getNotificationById(notificationId: string): Promise<Notification | null> {
    const client = await this.pool.connect();
    try {
      const query = `
        SELECT id, user_id as "userId", user_persona_id as "userPersonaId", title, body, type, category, priority, data, is_read as "isRead", is_delivered as "isDelivered", is_pushed as "isPushed", delivery_methods as "deliveryMethods", scheduled_at as "scheduledAt", expires_at as "expiresAt", action_url as "actionUrl", created_at as "createdAt", updated_at as "updatedAt"
        FROM notifications
        WHERE id = $1
      `;
      const result = await client.query(query, [notificationId]);
      if (result.rows.length === 0) return null;
      
      const notification = result.rows[0];
      return {
        ...notification,
        data: JSON.parse(notification.data),
        deliveryMethods: JSON.parse(notification.deliveryMethods)
      };
    } finally {
      client.release();
    }
  }

  async getNotificationsByUserId(userId: string, isRead?: boolean, limit: number = 50, offset: number = 0): Promise<Notification[]> {
    const client = await this.pool.connect();
    try {
      let query = `
        SELECT id, user_id as "userId", user_persona_id as "userPersonaId", title, body, type, category, priority, data, is_read as "isRead", is_delivered as "isDelivered", is_pushed as "isPushed", delivery_methods as "deliveryMethods", scheduled_at as "scheduledAt", expires_at as "expiresAt", action_url as "actionUrl", created_at as "createdAt", updated_at as "updatedAt"
        FROM notifications
        WHERE user_id = $1
      `;
      const values: any[] = [userId];
      let paramIndex = 2;

      if (isRead !== undefined) {
        query += ` AND is_read = $${paramIndex}`;
        values.push(isRead);
        paramIndex++;
      }

      query += ` ORDER BY created_at DESC LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`;
      values.push(limit, offset);

      const result = await client.query(query, values);
      
      return result.rows.map(notification => ({
        ...notification,
        data: JSON.parse(notification.data),
        deliveryMethods: JSON.parse(notification.deliveryMethods)
      }));
    } finally {
      client.release();
    }
  }

  async markNotificationAsRead(notificationId: string, userId: string): Promise<boolean> {
    const client = await this.pool.connect();
    try {
      const query = `
        UPDATE notifications
        SET is_read = true, updated_at = NOW()
        WHERE id = $1 AND user_id = $2
        RETURNING id
      `;
      const result = await client.query(query, [notificationId, userId]);
      return result.rows.length > 0;
    } finally {
      client.release();
    }
  }

  async markAllNotificationsAsRead(userId: string): Promise<boolean> {
    const client = await this.pool.connect();
    try {
      const query = `
        UPDATE notifications
        SET is_read = true, updated_at = NOW()
        WHERE user_id = $1 AND is_read = false
      `;
      const result = await client.query(query, [userId]);
      return result.rowCount !== null && result.rowCount > 0;
    } finally {
      client.release();
    }
  }

  async updateNotificationDeliveryStatus(notificationId: string, isDelivered: boolean, isPushed: boolean): Promise<boolean> {
    const client = await this.pool.connect();
    try {
      const query = `
        UPDATE notifications
        SET is_delivered = $2, is_pushed = $3, updated_at = NOW()
        WHERE id = $1
        RETURNING id
      `;
      const result = await client.query(query, [notificationId, isDelivered, isPushed]);
      return result.rows.length > 0;
    } finally {
      client.release();
    }
  }

  async createNotificationPreference(preferenceData: Omit<UserNotificationPreference, 'id' | 'createdAt' | 'updatedAt'>): Promise<UserNotificationPreference> {
    const client = await this.pool.connect();
    try {
      const query = `
        INSERT INTO notification_preferences (id, user_id, notification_type, enabled, frequency, categories, created_at, updated_at)
        VALUES ($1, $2, $3, $4, $5, $6, NOW(), NOW())
        RETURNING id, user_id as "userId", notification_type as "notificationType", enabled, frequency, categories, created_at as "createdAt", updated_at as "updatedAt"
      `;
      const values = [
        require('uuid').v4(),
        preferenceData.userId,
        preferenceData.notificationType,
        preferenceData.enabled,
        preferenceData.frequency,
        JSON.stringify(preferenceData.categories)
      ];

      const result = await client.query(query, values);
      return {
        ...result.rows[0],
        categories: JSON.parse(result.rows[0].categories)
      };
    } finally {
      client.release();
    }
  }

  async getNotificationPreference(userId: string, notificationType: string): Promise<UserNotificationPreference | null> {
    const client = await this.pool.connect();
    try {
      const query = `
        SELECT id, user_id as "userId", notification_type as "notificationType", enabled, frequency, categories, created_at as "createdAt", updated_at as "updatedAt"
        FROM notification_preferences
        WHERE user_id = $1 AND notification_type = $2
      `;
      const result = await client.query(query, [userId, notificationType]);
      if (result.rows.length === 0) return null;
      
      const preference = result.rows[0];
      return {
        ...preference,
        categories: JSON.parse(preference.categories)
      };
    } finally {
      client.release();
    }
  }

  async getNotificationPreferencesByUser(userId: string): Promise<UserNotificationPreference[]> {
    const client = await this.pool.connect();
    try {
      const query = `
        SELECT id, user_id as "userId", notification_type as "notificationType", enabled, frequency, categories, created_at as "createdAt", updated_at as "updatedAt"
        FROM notification_preferences
        WHERE user_id = $1
      `;
      const result = await client.query(query, [userId]);
      
      return result.rows.map(preference => ({
        ...preference,
        categories: JSON.parse(preference.categories)
      }));
    } finally {
      client.release();
    }
  }

  async updateNotificationPreference(userId: string, notificationType: string, updateData: Partial<UserNotificationPreference>): Promise<UserNotificationPreference | null> {
    const client = await this.pool.connect();
    try {
      const updateFields: string[] = [];
      const values: any[] = [];
      let paramIndex = 3;

      if (updateData.enabled !== undefined) {
        updateFields.push(`enabled = $${paramIndex}`);
        values.push(updateData.enabled);
        paramIndex++;
      }
      if (updateData.frequency !== undefined) {
        updateFields.push(`frequency = $${paramIndex}`);
        values.push(updateData.frequency);
        paramIndex++;
      }
      if (updateData.categories !== undefined) {
        updateFields.push(`categories = $${paramIndex}`);
        values.push(JSON.stringify(updateData.categories));
        paramIndex++;
      }

      if (updateFields.length === 0) {
        // If no fields to update, just return the existing preference
        return await this.getNotificationPreference(userId, notificationType);
      }

      updateFields.push(`updated_at = NOW()`);
      values.unshift(userId, notificationType); // First two values are userId and notificationType for WHERE clause

      const query = `
        UPDATE notification_preferences
        SET ${updateFields.join(', ')}
        WHERE user_id = $1 AND notification_type = $2
        RETURNING id, user_id as "userId", notification_type as "notificationType", enabled, frequency, categories, created_at as "createdAt", updated_at as "updatedAt"
      `;

      const result = await client.query(query, values);
      if (result.rows.length === 0) return null;
      
      const preference = result.rows[0];
      return {
        ...preference,
        categories: JSON.parse(preference.categories)
      };
    } finally {
      client.release();
    }
  }

  async createPushSubscription(subscriptionData: Omit<PushSubscription, 'id' | 'createdAt' | 'updatedAt'>): Promise<PushSubscription> {
    const client = await this.pool.connect();
    try {
      const query = `
        INSERT INTO push_subscriptions (id, user_id, endpoint, p256dh, auth, browser, device_info, created_at, updated_at)
        VALUES ($1, $2, $3, $4, $5, $6, $7, NOW(), NOW())
        ON CONFLICT (user_id, endpoint) 
        DO UPDATE SET 
          p256dh = $4,
          auth = $5,
          browser = $6,
          device_info = $7,
          updated_at = NOW()
        RETURNING id, user_id as "userId", endpoint, p256dh, auth, browser, device_info as "deviceInfo", created_at as "createdAt", updated_at as "updatedAt"
      `;
      const values = [
        require('uuid').v4(),
        subscriptionData.userId,
        subscriptionData.endpoint,
        subscriptionData.p256dh,
        subscriptionData.auth,
        subscriptionData.browser,
        subscriptionData.deviceInfo || null
      ];

      const result = await client.query(query, values);
      return result.rows[0];
    } finally {
      client.release();
    }
  }

  async getPushSubscriptionsByUserId(userId: string): Promise<PushSubscription[]> {
    const client = await this.pool.connect();
    try {
      const query = `
        SELECT id, user_id as "userId", endpoint, p256dh, auth, browser, device_info as "deviceInfo", created_at as "createdAt", updated_at as "updatedAt"
        FROM push_subscriptions
        WHERE user_id = $1
      `;
      const result = await client.query(query, [userId]);
      return result.rows;
    } finally {
      client.release();
    }
  }

  async deletePushSubscription(subscriptionId: string, userId: string): Promise<boolean> {
    const client = await this.pool.connect();
    try {
      const query = 'DELETE FROM push_subscriptions WHERE id = $1 AND user_id = $2';
      const result = await client.query(query, [subscriptionId, userId]);
      return result.rowCount !== null && result.rowCount > 0;
    } finally {
      client.release();
    }
  }

  async createNotificationTemplate(templateData: Omit<NotificationTemplate, 'id' | 'createdAt' | 'updatedAt'>): Promise<NotificationTemplate> {
    const client = await this.pool.connect();
    try {
      const query = `
        INSERT INTO notification_templates (id, name, type, title_template, body_template, default_delivery_methods, variables, created_at, updated_at)
        VALUES ($1, $2, $3, $4, $5, $6, $7, NOW(), NOW())
        RETURNING id, name, type, title_template as "titleTemplate", body_template as "bodyTemplate", default_delivery_methods as "defaultDeliveryMethods", variables, created_at as "createdAt", updated_at as "updatedAt"
      `;
      const values = [
        require('uuid').v4(),
        templateData.name,
        templateData.type,
        templateData.titleTemplate,
        templateData.bodyTemplate,
        JSON.stringify(templateData.defaultDeliveryMethods),
        JSON.stringify(templateData.variables)
      ];

      const result = await client.query(query, values);
      return {
        ...result.rows[0],
        defaultDeliveryMethods: JSON.parse(result.rows[0].defaultDeliveryMethods),
        variables: JSON.parse(result.rows[0].variables)
      };
    } finally {
      client.release();
    }
  }

  async getNotificationTemplateByType(type: string): Promise<NotificationTemplate | null> {
    const client = await this.pool.connect();
    try {
      const query = `
        SELECT id, name, type, title_template as "titleTemplate", body_template as "bodyTemplate", default_delivery_methods as "defaultDeliveryMethods", variables, created_at as "createdAt", updated_at as "updatedAt"
        FROM notification_templates
        WHERE type = $1
      `;
      const result = await client.query(query, [type]);
      if (result.rows.length === 0) return null;
      
      const template = result.rows[0];
      return {
        ...template,
        defaultDeliveryMethods: JSON.parse(template.defaultDeliveryMethods),
        variables: JSON.parse(template.variables)
      };
    } finally {
      client.release();
    }
  }
}