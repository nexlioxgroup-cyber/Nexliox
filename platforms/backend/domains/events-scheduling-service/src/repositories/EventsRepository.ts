import { Pool } from 'pg';
import { v4 as uuidv4 } from 'uuid';
import { 
  Event, 
  EventAttendee, 
  EventCategory, 
  EventInvitation, 
  EventReminder, 
  EventFeedback,
  EventSchedule,
  EventResource 
} from '../models';
import { config } from '../config';
import { logger } from '../utils/logger';

export class EventsRepository {
  private pool: Pool;

  constructor() {
    this.pool = new Pool({
      connectionString: config.DATABASE_URL,
      max: 20,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 2000,
    });

    this.pool.on('error', (err) => {
      logger.error('Unexpected error on idle client', err);
    });
  }

  // Event methods
  async createEvent(eventData: Omit<Event, 'id' | 'createdAt' | 'updatedAt' | 'currentAttendees'>): Promise<Event> {
    const client = await this.pool.connect();
    try {
      const query = `
        INSERT INTO events (id, title, description, organizer_id, organizer_type, start_time, end_time, timezone, location, location_type, virtual_url, max_attendees, current_attendees, status, privacy_level, is_recurring, recurrence_rule, tags, cover_image, created_at, updated_at)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, 0, $13, $14, $15, $16, $17, $18, NOW(), NOW())
        RETURNING id, title, description, organizer_id as "organizerId", organizer_type as "organizerType", start_time as "startTime", end_time as "endTime", timezone, location, location_type as "locationType", virtual_url as "virtualUrl", max_attendees as "maxAttendees", current_attendees as "currentAttendees", status, privacy_level as "privacyLevel", is_recurring as "isRecurring", recurrence_rule as "recurrenceRule", tags, cover_image as "coverImage", created_at as "createdAt", updated_at as "updatedAt", deleted_at as "deletedAt"
      `;
      const values = [
        uuidv4(),
        eventData.title,
        eventData.description,
        eventData.organizerId,
        eventData.organizerType,
        eventData.startTime,
        eventData.endTime,
        eventData.timezone,
        eventData.location,
        eventData.locationType,
        eventData.virtualUrl,
        eventData.maxAttendees,
        eventData.status,
        eventData.privacyLevel,
        eventData.isRecurring,
        eventData.recurrenceRule,
        eventData.tags,
        eventData.coverImage
      ];

      const result = await client.query(query, values);
      return result.rows[0];
    } finally {
      client.release();
    }
  }

  async getEventById(eventId: string): Promise<Event | null> {
    const client = await this.pool.connect();
    try {
      const query = `
        SELECT id, title, description, organizer_id as "organizerId", organizer_type as "organizerType", start_time as "startTime", end_time as "endTime", timezone, location, location_type as "locationType", virtual_url as "virtualUrl", max_attendees as "maxAttendees", current_attendees as "currentAttendees", status, privacy_level as "privacyLevel", is_recurring as "isRecurring", recurrence_rule as "recurrenceRule", tags, cover_image as "coverImage", created_at as "createdAt", updated_at as "updatedAt", deleted_at as "deletedAt"
        FROM events
        WHERE id = $1 AND deleted_at IS NULL
      `;
      const result = await client.query(query, [eventId]);
      return result.rows[0] || null;
    } finally {
      client.release();
    }
  }

  async getEventsByOrganizer(organizerId: string, organizerType: string, limit: number = 20, offset: number = 0): Promise<Event[]> {
    const client = await this.pool.connect();
    try {
      const query = `
        SELECT id, title, description, organizer_id as "organizerId", organizer_type as "organizerType", start_time as "startTime", end_time as "endTime", timezone, location, location_type as "locationType", virtual_url as "virtualUrl", max_attendees as "maxAttendees", current_attendees as "currentAttendees", status, privacy_level as "privacyLevel", is_recurring as "isRecurring", recurrence_rule as "recurrenceRule", tags, cover_image as "coverImage", created_at as "createdAt", updated_at as "updatedAt", deleted_at as "deletedAt"
        FROM events
        WHERE organizer_id = $1 AND organizer_type = $2 AND deleted_at IS NULL
        ORDER BY created_at DESC
        LIMIT $3 OFFSET $4
      `;
      const result = await client.query(query, [organizerId, organizerType, limit, offset]);
      return result.rows;
    } finally {
      client.release();
    }
  }

  async updateEvent(eventId: string, eventData: Partial<Event>): Promise<Event | null> {
    const client = await this.pool.connect();
    try {
      // Build dynamic query based on provided fields
      const updateFields: string[] = [];
      const values: any[] = [];
      let valueIndex = 2;

      for (const [key, value] of Object.entries(eventData)) {
        if (key !== 'id' && key !== 'createdAt' && key !== 'updatedAt') {
          updateFields.push(`${key.replace(/([A-Z])/g, '_$1').toLowerCase()} = $${valueIndex}`);
          values.push(value);
          valueIndex++;
        }
      }

      if (updateFields.length === 0) {
        return await this.getEventById(eventId);
      }

      values.unshift(eventId); // Add eventId as first parameter

      const query = `
        UPDATE events
        SET ${updateFields.join(', ')}, updated_at = NOW()
        WHERE id = $1 AND deleted_at IS NULL
        RETURNING id, title, description, organizer_id as "organizerId", organizer_type as "organizerType", start_time as "startTime", end_time as "endTime", timezone, location, location_type as "locationType", virtual_url as "virtualUrl", max_attendees as "maxAttendees", current_attendees as "currentAttendees", status, privacy_level as "privacyLevel", is_recurring as "isRecurring", recurrence_rule as "recurrenceRule", tags, cover_image as "coverImage", created_at as "createdAt", updated_at as "updatedAt", deleted_at as "deletedAt"
      `;

      const result = await client.query(query, values);
      return result.rows[0] || null;
    } finally {
      client.release();
    }
  }

  async deleteEvent(eventId: string): Promise<boolean> {
    const client = await this.pool.connect();
    try {
      const query = `
        UPDATE events
        SET deleted_at = NOW()
        WHERE id = $1
        RETURNING id
      `;
      const result = await client.query(query, [eventId]);
      return result.rows.length > 0;
    } finally {
      client.release();
    }
  }

  // Event Attendee methods
  async addEventAttendee(attendeeData: Omit<EventAttendee, 'id' | 'createdAt' | 'updatedAt'>): Promise<EventAttendee> {
    const client = await this.pool.connect();
    try {
      const query = `
        INSERT INTO event_attendees (id, event_id, user_id, status, rsvp_time, is_host, is_speaker, created_at, updated_at)
        VALUES ($1, $2, $3, $4, $5, $6, $7, NOW(), NOW())
        ON CONFLICT (event_id, user_id)
        DO UPDATE SET
          status = EXCLUDED.status,
          rsvp_time = EXCLUDED.rsvp_time,
          is_host = EXCLUDED.is_host,
          is_speaker = EXCLUDED.is_speaker,
          updated_at = NOW()
        RETURNING id, event_id as "eventId", user_id as "userId", status, rsvp_time as "rsvpTime", is_host as "isHost", is_speaker as "isSpeaker", created_at as "createdAt", updated_at as "updatedAt"
      `;
      const values = [
        uuidv4(),
        attendeeData.eventId,
        attendeeData.userId,
        attendeeData.status,
        attendeeData.rsvpTime,
        attendeeData.isHost,
        attendeeData.isSpeaker
      ];

      const result = await client.query(query, values);
      
      // Update current attendees count in events table
      await client.query(`
        UPDATE events 
        SET current_attendees = (
          SELECT COUNT(*) 
          FROM event_attendees 
          WHERE event_id = $1 AND status IN ('accepted', 'maybe')
        )
        WHERE id = $1
      `, [attendeeData.eventId]);
      
      return result.rows[0];
    } finally {
      client.release();
    }
  }

  async getEventAttendees(eventId: string): Promise<EventAttendee[]> {
    const client = await this.pool.connect();
    try {
      const query = `
        SELECT id, event_id as "eventId", user_id as "userId", status, rsvp_time as "rsvpTime", is_host as "isHost", is_speaker as "isSpeaker", created_at as "createdAt", updated_at as "updatedAt"
        FROM event_attendees
        WHERE event_id = $1
      `;
      const result = await client.query(query, [eventId]);
      return result.rows;
    } finally {
      client.release();
    }
  }

  async removeEventAttendee(eventId: string, userId: string): Promise<boolean> {
    const client = await this.pool.connect();
    try {
      const query = 'DELETE FROM event_attendees WHERE event_id = $1 AND user_id = $2 RETURNING id';
      const result = await client.query(query, [eventId, userId]);
      
      if (result.rows.length > 0) {
        // Update current attendees count in events table
        await client.query(`
          UPDATE events 
          SET current_attendees = (
            SELECT COUNT(*) 
            FROM event_attendees 
            WHERE event_id = $1 AND status IN ('accepted', 'maybe')
          )
          WHERE id = $1
        `, [eventId]);
      }
      
      return result.rows.length > 0;
    } finally {
      client.release();
    }
  }

  // Event Category methods
  async createEventCategory(categoryData: Omit<EventCategory, 'id' | 'createdAt' | 'updatedAt'>): Promise<EventCategory> {
    const client = await this.pool.connect();
    try {
      const query = `
        INSERT INTO event_categories (id, name, description, icon, color, is_default, created_at, updated_at)
        VALUES ($1, $2, $3, $4, $5, $6, NOW(), NOW())
        RETURNING id, name, description, icon, color, is_default as "isDefault", created_at as "createdAt", updated_at as "updatedAt"
      `;
      const values = [
        uuidv4(),
        categoryData.name,
        categoryData.description,
        categoryData.icon,
        categoryData.color,
        categoryData.isDefault
      ];

      const result = await client.query(query, values);
      return result.rows[0];
    } finally {
      client.release();
    }
  }

  async getEventCategoryById(categoryId: string): Promise<EventCategory | null> {
    const client = await this.pool.connect();
    try {
      const query = `
        SELECT id, name, description, icon, color, is_default as "isDefault", created_at as "createdAt", updated_at as "updatedAt"
        FROM event_categories
        WHERE id = $1
      `;
      const result = await client.query(query, [categoryId]);
      return result.rows[0] || null;
    } finally {
      client.release();
    }
  }

  async getAllEventCategories(): Promise<EventCategory[]> {
    const client = await this.pool.connect();
    try {
      const query = `
        SELECT id, name, description, icon, color, is_default as "isDefault", created_at as "createdAt", updated_at as "updatedAt"
        FROM event_categories
        ORDER BY name
      `;
      const result = await client.query(query);
      return result.rows;
    } finally {
      client.release();
    }
  }

  // Event Invitation methods
  async createEventInvitation(invitationData: Omit<EventInvitation, 'id' | 'createdAt' | 'updatedAt'>): Promise<EventInvitation> {
    const client = await this.pool.connect();
    try {
      const query = `
        INSERT INTO event_invitations (id, event_id, sender_id, recipient_id, status, sent_at, responded_at, message, created_at, updated_at)
        VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW(), NOW())
        RETURNING id, event_id as "eventId", sender_id as "senderId", recipient_id as "recipientId", status, sent_at as "sentAt", responded_at as "respondedAt", message, created_at as "createdAt", updated_at as "updatedAt"
      `;
      const values = [
        uuidv4(),
        invitationData.eventId,
        invitationData.senderId,
        invitationData.recipientId,
        invitationData.status,
        invitationData.sentAt,
        invitationData.respondedAt,
        invitationData.message
      ];

      const result = await client.query(query, values);
      return result.rows[0];
    } finally {
      client.release();
    }
  }

  async getEventInvitationsByEvent(eventId: string): Promise<EventInvitation[]> {
    const client = await this.pool.connect();
    try {
      const query = `
        SELECT id, event_id as "eventId", sender_id as "senderId", recipient_id as "recipientId", status, sent_at as "sentAt", responded_at as "respondedAt", message, created_at as "createdAt", updated_at as "updatedAt"
        FROM event_invitations
        WHERE event_id = $1
      `;
      const result = await client.query(query, [eventId]);
      return result.rows;
    } finally {
      client.release();
    }
  }

  async updateEventInvitationStatus(invitationId: string, status: string, respondedAt?: Date): Promise<EventInvitation | null> {
    const client = await this.pool.connect();
    try {
      const query = `
        UPDATE event_invitations
        SET status = $2, responded_at = $3, updated_at = NOW()
        WHERE id = $1
        RETURNING id, event_id as "eventId", sender_id as "senderId", recipient_id as "recipientId", status, sent_at as "sentAt", responded_at as "respondedAt", message, created_at as "createdAt", updated_at as "updatedAt"
      `;
      const result = await client.query(query, [invitationId, status, respondedAt || null]);
      return result.rows[0] || null;
    } finally {
      client.release();
    }
  }

  // Event Reminder methods
  async createEventReminder(reminderData: Omit<EventReminder, 'id' | 'createdAt' | 'updatedAt'>): Promise<EventReminder> {
    const client = await this.pool.connect();
    try {
      const query = `
        INSERT INTO event_reminders (id, event_id, user_id, reminder_time, method, sent, sent_at, created_at, updated_at)
        VALUES ($1, $2, $3, $4, $5, $6, $7, NOW(), NOW())
        RETURNING id, event_id as "eventId", user_id as "userId", reminder_time as "reminderTime", method, sent, sent_at as "sentAt", created_at as "createdAt", updated_at as "updatedAt"
      `;
      const values = [
        uuidv4(),
        reminderData.eventId,
        reminderData.userId,
        reminderData.reminderTime,
        reminderData.method,
        reminderData.sent,
        reminderData.sentAt
      ];

      const result = await client.query(query, values);
      return result.rows[0];
    } finally {
      client.release();
    }
  }

  async getEventRemindersByUser(userId: string): Promise<EventReminder[]> {
    const client = await this.pool.connect();
    try {
      const query = `
        SELECT id, event_id as "eventId", user_id as "userId", reminder_time as "reminderTime", method, sent, sent_at as "sentAt", created_at as "createdAt", updated_at as "updatedAt"
        FROM event_reminders
        WHERE user_id = $1
        ORDER BY reminder_time ASC
      `;
      const result = await client.query(query, [userId]);
      return result.rows;
    } finally {
      client.release();
    }
  }

  async markEventReminderAsSent(reminderId: string): Promise<EventReminder | null> {
    const client = await this.pool.connect();
    try {
      const query = `
        UPDATE event_reminders
        SET sent = true, sent_at = NOW(), updated_at = NOW()
        WHERE id = $1
        RETURNING id, event_id as "eventId", user_id as "userId", reminder_time as "reminderTime", method, sent, sent_at as "sentAt", created_at as "createdAt", updated_at as "updatedAt"
      `;
      const result = await client.query(query, [reminderId]);
      return result.rows[0] || null;
    } finally {
      client.release();
    }
  }

  // Event Feedback methods
  async createEventFeedback(feedbackData: Omit<EventFeedback, 'id' | 'createdAt' | 'updatedAt'>): Promise<EventFeedback> {
    const client = await this.pool.connect();
    try {
      const query = `
        INSERT INTO event_feedback (id, event_id, user_id, rating, comment, anonymous, created_at, updated_at)
        VALUES ($1, $2, $3, $4, $5, $6, NOW(), NOW())
        ON CONFLICT (event_id, user_id)
        DO UPDATE SET
          rating = EXCLUDED.rating,
          comment = EXCLUDED.comment,
          anonymous = EXCLUDED.anonymous,
          updated_at = NOW()
        RETURNING id, event_id as "eventId", user_id as "userId", rating, comment, anonymous, created_at as "createdAt", updated_at as "updatedAt"
      `;
      const values = [
        uuidv4(),
        feedbackData.eventId,
        feedbackData.userId,
        feedbackData.rating,
        feedbackData.comment,
        feedbackData.anonymous
      ];

      const result = await client.query(query, values);
      return result.rows[0];
    } finally {
      client.release();
    }
  }

  async getEventFeedbackByEvent(eventId: string): Promise<EventFeedback[]> {
    const client = await this.pool.connect();
    try {
      const query = `
        SELECT id, event_id as "eventId", user_id as "userId", rating, comment, anonymous, created_at as "createdAt", updated_at as "updatedAt"
        FROM event_feedback
        WHERE event_id = $1
        ORDER BY created_at DESC
      `;
      const result = await client.query(query, [eventId]);
      return result.rows;
    } finally {
      client.release();
    }
  }

  async getEventAverageRating(eventId: string): Promise<number> {
    const client = await this.pool.connect();
    try {
      const query = `
        SELECT AVG(rating) as avg_rating
        FROM event_feedback
        WHERE event_id = $1
      `;
      const result = await client.query(query, [eventId]);
      return result.rows[0]?.avg_rating ? parseFloat(result.rows[0].avg_rating) : 0;
    } finally {
      client.release();
    }
  }

  // Event Schedule methods
  async createEventSchedule(scheduleData: Omit<EventSchedule, 'id' | 'createdAt' | 'updatedAt'>): Promise<EventSchedule> {
    const client = await this.pool.connect();
    try {
      const query = `
        INSERT INTO event_schedules (id, event_id, schedule, timezone, created_at, updated_at)
        VALUES ($1, $2, $3, $4, NOW(), NOW())
        RETURNING id, event_id as "eventId", schedule, timezone, created_at as "createdAt", updated_at as "updatedAt"
      `;
      const values = [
        uuidv4(),
        scheduleData.eventId,
        JSON.stringify(scheduleData.schedule),
        scheduleData.timezone
      ];

      const result = await client.query(query, values);
      return result.rows[0];
    } finally {
      client.release();
    }
  }

  async getEventScheduleByEvent(eventId: string): Promise<EventSchedule | null> {
    const client = await this.pool.connect();
    try {
      const query = `
        SELECT id, event_id as "eventId", schedule, timezone, created_at as "createdAt", updated_at as "updatedAt"
        FROM event_schedules
        WHERE event_id = $1
      `;
      const result = await client.query(query, [eventId]);
      if (result.rows[0]) {
        // Parse the schedule JSON
        result.rows[0].schedule = JSON.parse(result.rows[0].schedule);
      }
      return result.rows[0] || null;
    } finally {
      client.release();
    }
  }

  // Event Resource methods
  async createEventResource(resourceData: Omit<EventResource, 'id' | 'createdAt' | 'updatedAt'>): Promise<EventResource> {
    const client = await this.pool.connect();
    try {
      const query = `
        INSERT INTO event_resources (id, event_id, name, type, description, quantity, is_available, created_at, updated_at)
        VALUES ($1, $2, $3, $4, $5, $6, $7, NOW(), NOW())
        RETURNING id, event_id as "eventId", name, type, description, quantity, is_available as "isAvailable", created_at as "createdAt", updated_at as "updatedAt"
      `;
      const values = [
        uuidv4(),
        resourceData.eventId,
        resourceData.name,
        resourceData.type,
        resourceData.description,
        resourceData.quantity,
        resourceData.isAvailable
      ];

      const result = await client.query(query, values);
      return result.rows[0];
    } finally {
      client.release();
    }
  }

  async getEventResourcesByEvent(eventId: string): Promise<EventResource[]> {
    const client = await this.pool.connect();
    try {
      const query = `
        SELECT id, event_id as "eventId", name, type, description, quantity, is_available as "isAvailable", created_at as "createdAt", updated_at as "updatedAt"
        FROM event_resources
        WHERE event_id = $1
        ORDER BY name
      `;
      const result = await client.query(query, [eventId]);
      return result.rows;
    } finally {
      client.release();
    }
  }
}