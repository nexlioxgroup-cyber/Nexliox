import { Product } from '../../domain/models/Product';
import { ProductRepository } from '../../domain/repositories/ProductRepository';
import { DatabaseConnection } from '../../infrastructure/database/DatabaseConnection';
import { DatabaseService } from '../../infrastructure/database/DatabaseService';
import { QueryResult } from 'pg';

export enum SkillRoomBookingStatus {
  Booked = 'booked',
  Completed = 'completed',
  Cancelled = 'cancelled',
  InSession = 'in_session'
}

export class SkillRoomService {
  private db: DatabaseService;
  private productRepository: ProductRepository;

  constructor(productRepository: ProductRepository) {
    const dbConnection = DatabaseConnection.getInstance();
    this.db = dbConnection.getDatabaseService();
    this.productRepository = productRepository;
  }

  /**
   * Book a skill room session
   * @param bookingData The booking data
   */
  async bookSkillRoom(bookingData: BookSkillRoomRequest): Promise<SkillRoomBooking> {
    // Verify the product is a skill room
    const product = await this.productRepository.findById(bookingData.productId);
    if (!product) {
      throw new Error('Product not found');
    }

    if (!product.isSkillRoomType()) {
      throw new Error('Product is not a skill room');
    }

    // Check if the skill room has available capacity
    if (product.inventoryCount <= 0) {
      throw new Error('No available slots for this skill room');
    }

    // Check if there's already a booking for this user at this time
    const existingBooking = await this.getBookingByUserAndTime(
      bookingData.userId, 
      bookingData.scheduledTime, 
      bookingData.duration
    );
    if (existingBooking) {
      throw new Error('User already has a booking at this time');
    }

    const bookingId = this.generateId();
    
    const query = `
      INSERT INTO skill_room_bookings (
        id, product_id, user_id, scheduled_time, duration, status, metadata, created_at, updated_at
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      RETURNING *
    `;
    
    const values = [
      bookingId,
      bookingData.productId,
      bookingData.userId,
      bookingData.scheduledTime,
      bookingData.duration || product.skillRoomDetails?.duration || 60,
      SkillRoomBookingStatus.Booked,
      bookingData.metadata ? JSON.stringify(bookingData.metadata) : null,
      new Date(),
      new Date()
    ];
    
    const result: QueryResult = await this.db.query(query, values);
    
    // Update product inventory
    await this.productRepository.updateInventory(bookingData.productId, product.inventoryCount - 1);
    
    return this.mapRowToSkillRoomBooking(result.rows[0]);
  }

  /**
   * Cancel a skill room booking
   * @param bookingId The booking ID
   * @param userId The user ID (for authorization)
   */
  async cancelBooking(bookingId: string, userId: string): Promise<SkillRoomBooking> {
    const booking = await this.getBookingById(bookingId);
    
    if (booking.userId !== userId) {
      throw new Error('Unauthorized: Cannot cancel booking for another user');
    }
    
    if (booking.status !== SkillRoomBookingStatus.Booked) {
      throw new Error('Cannot cancel booking that is not in booked status');
    }

    const query = `
      UPDATE skill_room_bookings 
      SET status = $1, updated_at = $2 
      WHERE id = $3
    `;
    
    await this.db.query(query, [SkillRoomBookingStatus.Cancelled, new Date(), bookingId]);

    // Restore product inventory
    const product = await this.productRepository.findById(booking.productId);
    if (product) {
      await this.productRepository.updateInventory(booking.productId, product.inventoryCount + 1);
    }
    
    return await this.getBookingById(bookingId);
  }

  /**
   * Get a booking by ID
   * @param bookingId The booking ID
   */
  async getBookingById(bookingId: string): Promise<SkillRoomBooking> {
    const query = 'SELECT * FROM skill_room_bookings WHERE id = $1';
    const result: QueryResult = await this.db.query(query, [bookingId]);
    
    if (result.rows.length === 0) {
      throw new Error('Skill room booking not found');
    }
    
    return this.mapRowToSkillRoomBooking(result.rows[0]);
  }

  /**
   * Get bookings by user ID
   * @param userId The user ID
   */
  async getBookingsByUser(userId: string): Promise<SkillRoomBooking[]> {
    const query = 'SELECT * FROM skill_room_bookings WHERE user_id = $1 ORDER BY scheduled_time DESC';
    const result: QueryResult = await this.db.query(query, [userId]);
    
    return result.rows.map(row => this.mapRowToSkillRoomBooking(row));
  }

  /**
   * Get bookings by product ID
   * @param productId The product ID
   */
  async getBookingsByProduct(productId: string): Promise<SkillRoomBooking[]> {
    const query = 'SELECT * FROM skill_room_bookings WHERE product_id = $1 ORDER BY scheduled_time DESC';
    const result: QueryResult = await this.db.query(query, [productId]);
    
    return result.rows.map(row => this.mapRowToSkillRoomBooking(row));
  }

  /**
   * Get bookings by status
   * @param status The booking status
   */
  async getBookingsByStatus(status: SkillRoomBookingStatus): Promise<SkillRoomBooking[]> {
    const query = 'SELECT * FROM skill_room_bookings WHERE status = $1 ORDER BY scheduled_time DESC';
    const result: QueryResult = await this.db.query(query, [status]);
    
    return result.rows.map(row => this.mapRowToSkillRoomBooking(row));
  }

  /**
   * Get upcoming bookings for a user
   * @param userId The user ID
   */
  async getUpcomingBookings(userId: string): Promise<SkillRoomBooking[]> {
    const query = `
      SELECT * FROM skill_room_bookings 
      WHERE user_id = $1 
      AND status = $2 
      AND scheduled_time > $3
      ORDER BY scheduled_time ASC
    `;
    const result: QueryResult = await this.db.query(query, [userId, SkillRoomBookingStatus.Booked, new Date()]);
    
    return result.rows.map(row => this.mapRowToSkillRoomBooking(row));
  }

  /**
   * Get bookings by time range
   * @param productId The product ID
   * @param startTime Start time
   * @param endTime End time
   */
  async getBookingsByTimeRange(
    productId: string, 
    startTime: Date, 
    endTime: Date
  ): Promise<SkillRoomBooking[]> {
    const query = `
      SELECT * FROM skill_room_bookings 
      WHERE product_id = $1 
      AND scheduled_time >= $2 
      AND scheduled_time <= $3
      ORDER BY scheduled_time ASC
    `;
    const result: QueryResult = await this.db.query(query, [productId, startTime, endTime]);
    
    return result.rows.map(row => this.mapRowToSkillRoomBooking(row));
  }

  /**
   * Check if a booking exists for a user at a specific time
   * @param userId The user ID
   * @param scheduledTime The scheduled time
   * @param duration The duration in minutes
   */
  async getBookingByUserAndTime(
    userId: string, 
    scheduledTime: Date, 
    duration: number = 60
  ): Promise<SkillRoomBooking | null> {
    // Calculate the end time for the session
    const endTime = new Date(scheduledTime.getTime() + duration * 60000);
    
    const query = `
      SELECT * FROM skill_room_bookings 
      WHERE user_id = $1 
      AND status = $2
      AND (
        (scheduled_time <= $3 AND (scheduled_time + (duration * INTERVAL '1 minute')) > $3) OR
        (scheduled_time < $4 AND (scheduled_time + (duration * INTERVAL '1 minute')) >= $4) OR
        (scheduled_time >= $3 AND (scheduled_time + (duration * INTERVAL '1 minute')) <= $4)
      )
    `;
    
    const result: QueryResult = await this.db.query(query, [
      userId, 
      SkillRoomBookingStatus.Booked, 
      scheduledTime, 
      endTime
    ]);
    
    if (result.rows.length === 0) {
      return null;
    }
    
    return this.mapRowToSkillRoomBooking(result.rows[0]);
  }

  /**
   * Update booking status
   * @param bookingId The booking ID
   * @param status The new status
   */
  async updateBookingStatus(bookingId: string, status: SkillRoomBookingStatus): Promise<SkillRoomBooking> {
    const query = `
      UPDATE skill_room_bookings 
      SET status = $1, updated_at = $2 
      WHERE id = $3
    `;
    
    await this.db.query(query, [status, new Date(), bookingId]);
    
    return await this.getBookingById(bookingId);
  }

  /**
   * Generate a unique ID
   * @private
   */
  private generateId(): string {
    return 'book_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
  }

  /**
   * Map database row to SkillRoomBooking domain model
   * @param row Database row
   */
  private mapRowToSkillRoomBooking(row: any): SkillRoomBooking {
    let metadata: Record<string, any> | undefined;
    if (row.metadata) {
      if (typeof row.metadata === 'string') {
        try {
          metadata = JSON.parse(row.metadata);
        } catch (e) {
          metadata = row.metadata;
        }
      } else {
        metadata = row.metadata;
      }
    }
    
    return {
      id: row.id,
      productId: row.product_id,
      userId: row.user_id,
      scheduledTime: row.scheduled_time,
      duration: row.duration,
      status: row.status,
      metadata: metadata,
      createdAt: row.created_at,
      updatedAt: row.updated_at
    };
  }
}

export interface BookSkillRoomRequest {
  productId: string;
  userId: string;
  scheduledTime: Date;
  duration?: number; // in minutes
  metadata?: Record<string, any>;
}

export interface SkillRoomBooking {
  id: string;
  productId: string;
  userId: string;
  scheduledTime: Date;
  duration: number;
  status: SkillRoomBookingStatus;
  metadata?: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
}