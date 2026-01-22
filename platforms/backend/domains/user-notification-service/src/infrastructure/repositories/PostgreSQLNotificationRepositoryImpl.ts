import { Notification, NotificationStatus, NotificationType } from '../../domain/models/Notification';
import { NotificationRepository } from '../../domain/repositories/NotificationRepository';
import { Pool, QueryResult } from 'pg';
import { config } from 'dotenv';

// Load environment variables
config();

export class PostgreSQLNotificationRepositoryImpl implements NotificationRepository {
  private pool: Pool;

  constructor() {
    // Get database configuration from environment variables
    const databaseUrl = process.env.DATABASE_URL || 'postgresql://user:password@localhost:5432/notification_db';
    
    this.pool = new Pool({
      connectionString: databaseUrl,
      max: 20,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 2000,
    });
    
    // Initialize the database schema
    this.initializeSchema()
      .then(() => console.log('PostgreSQL notification repository initialized'))
      .catch(error => console.error('Failed to initialize PostgreSQL notification repository:', error));
  }

  private async initializeSchema(): Promise<void> {
    const client = await this.pool.connect();
    
    try {
      // Create notifications table if it doesn't exist
      await client.query(`
        CREATE TABLE IF NOT EXISTS notifications (
          id VARCHAR(255) PRIMARY KEY,
          user_id VARCHAR(255) NOT NULL,
          type VARCHAR(50) NOT NULL,
          title TEXT NOT NULL,
          content TEXT NOT NULL,
          status VARCHAR(50) NOT NULL,
          priority INTEGER DEFAULT 0,
          scheduled_at TIMESTAMP,
          sent_at TIMESTAMP,
          read_at TIMESTAMP,
          device_id VARCHAR(255),
          device_type VARCHAR(50),
          metadata JSONB,
          created_at TIMESTAMP NOT NULL DEFAULT NOW(),
          updated_at TIMESTAMP NOT NULL DEFAULT NOW()
        )
      `);
      
      // Create indexes for better performance
      await client.query(`
        CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON notifications(user_id);
        CREATE INDEX IF NOT EXISTS idx_notifications_status ON notifications(status);
        CREATE INDEX IF NOT EXISTS idx_notifications_type ON notifications(type);
        CREATE INDEX IF NOT EXISTS idx_notifications_created_at ON notifications(created_at);
        CREATE INDEX IF NOT EXISTS idx_notifications_user_device ON notifications(user_id, device_id);
      `);
      
      console.log('PostgreSQL notification schema initialized successfully');
    } finally {
      client.release();
    }
  }

  async create(notification: Omit<Notification, 'id' | 'createdAt' | 'updatedAt'>): Promise<Notification> {
    const client = await this.pool.connect();
    
    try {
      const newNotification: Notification = {
        id: this.generateId(),
        ...notification,
        createdAt: new Date(),
        updatedAt: new Date()
      };
      
      const query = `
        INSERT INTO notifications (
          id, user_id, type, title, content, status, priority, 
          scheduled_at, sent_at, read_at, device_id, device_type, 
          metadata, created_at, updated_at
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)
        RETURNING *
      `;
      
      const values = [
        newNotification.id,
        newNotification.userId,
        newNotification.type,
        newNotification.title,
        newNotification.content,
        newNotification.status,
        newNotification.priority,
        newNotification.scheduledAt,
        newNotification.sentAt,
        newNotification.readAt,
        newNotification.deviceId,
        newNotification.deviceType,
        newNotification.metadata ? JSON.stringify(newNotification.metadata) : null,
        newNotification.createdAt,
        newNotification.updatedAt
      ];
      
      const result: QueryResult = await client.query(query, values);
      return this.mapRowToNotification(result.rows[0]);
    } finally {
      client.release();
    }
  }

  async findById(id: string): Promise<Notification | null> {
    const client = await this.pool.connect();
    
    try {
      const query = 'SELECT * FROM notifications WHERE id = $1';
      const result: QueryResult = await client.query(query, [id]);
      
      if (result.rows.length === 0) {
        return null;
      }
      
      return this.mapRowToNotification(result.rows[0]);
    } finally {
      client.release();
    }
  }

  async findByUserId(userId: string): Promise<Notification[]> {
    const client = await this.pool.connect();
    
    try {
      const query = 'SELECT * FROM notifications WHERE user_id = $1 ORDER BY created_at DESC';
      const result: QueryResult = await client.query(query, [userId]);
      
      return result.rows.map(row => this.mapRowToNotification(row));
    } finally {
      client.release();
    }
  }

  async findByUserIdAndStatus(userId: string, status: NotificationStatus): Promise<Notification[]> {
    const client = await this.pool.connect();
    
    try {
      const query = 'SELECT * FROM notifications WHERE user_id = $1 AND status = $2 ORDER BY created_at DESC';
      const result: QueryResult = await client.query(query, [userId, status]);
      
      return result.rows.map(row => this.mapRowToNotification(row));
    } finally {
      client.release();
    }
  }

  async findByType(type: NotificationType): Promise<Notification[]> {
    const client = await this.pool.connect();
    
    try {
      const query = 'SELECT * FROM notifications WHERE type = $1 ORDER BY created_at DESC';
      const result: QueryResult = await client.query(query, [type]);
      
      return result.rows.map(row => this.mapRowToNotification(row));
    } finally {
      client.release();
    }
  }

  async findByUserIdAndDeviceId(userId: string, deviceId: string): Promise<Notification[]> {
    const client = await this.pool.connect();
    
    try {
      const query = 'SELECT * FROM notifications WHERE user_id = $1 AND device_id = $2 ORDER BY created_at DESC';
      const result: QueryResult = await client.query(query, [userId, deviceId]);
      
      return result.rows.map(row => this.mapRowToNotification(row));
    } finally {
      client.release();
    }
  }

  async update(id: string, updates: Partial<Notification>): Promise<Notification> {
    const client = await this.pool.connect();
    
    try {
      // Build dynamic update query
      const updateFields: string[] = [];
      const values: any[] = [];
      let paramIndex = 1;
      
      Object.keys(updates).forEach(key => {
        if (key !== 'id' && key !== 'createdAt') {
          updateFields.push(`${this.camelToSnakeCase(key)} = $${paramIndex}`);
          values.push((updates as any)[key]);
          paramIndex++;
        }
      });
      
      // Always update the updated_at timestamp
      updateFields.push(`updated_at = $${paramIndex}`);
      values.push(new Date());
      paramIndex++;
      
      values.push(id); // For the WHERE clause
      
      const query = `UPDATE notifications SET ${updateFields.join(', ')} WHERE id = $${paramIndex} RETURNING *`;
      const result: QueryResult = await client.query(query, values);
      
      if (result.rows.length === 0) {
        throw new Error('Notification not found');
      }
      
      return this.mapRowToNotification(result.rows[0]);
    } finally {
      client.release();
    }
  }

  async delete(id: string): Promise<void> {
    const client = await this.pool.connect();
    
    try {
      const query = 'DELETE FROM notifications WHERE id = $1';
      await client.query(query, [id]);
    } finally {
      client.release();
    }
  }

  async markAsRead(id: string): Promise<Notification> {
    return await this.update(id, { 
      status: NotificationStatus.READ,
      readAt: new Date()
    });
  }

  async markAsSent(id: string): Promise<Notification> {
    return await this.update(id, { 
      status: NotificationStatus.SENT,
      sentAt: new Date()
    });
  }

  // Archive notifications older than 30 days from Firestore to PostgreSQL
  async archiveOldNotifications(): Promise<number> {
    // This method would be called by a background job
    // In a real implementation, it would:
    // 1. Query Firestore for notifications older than 30 days
    // 2. Insert them into PostgreSQL
    // 3. Delete them from Firestore
    // 
    // For now, we'll just return 0 to indicate no notifications were archived
    console.log('Archiving old notifications from Firestore to PostgreSQL');
    return 0;
  }

  private generateId(): string {
    return 'notification-' + Date.now() + '-' + Math.floor(Math.random() * 1000);
  }

  private mapRowToNotification(row: any): Notification {
    return {
      id: row.id,
      userId: row.user_id,
      type: row.type as NotificationType,
      title: row.title,
      content: row.content,
      status: row.status as NotificationStatus,
      priority: row.priority,
      scheduledAt: row.scheduled_at,
      sentAt: row.sent_at,
      readAt: row.read_at,
      deviceId: row.device_id,
      deviceType: row.device_type,
      metadata: row.metadata ? JSON.parse(row.metadata) : undefined,
      createdAt: row.created_at,
      updatedAt: row.updated_at
    };
  }

  private camelToSnakeCase(str: string): string {
    return str.replace(/[A-Z]/g, letter => `_${letter.toLowerCase()}`);
  }

  // Close the database connection pool
  async close(): Promise<void> {
    await this.pool.end();
  }
}