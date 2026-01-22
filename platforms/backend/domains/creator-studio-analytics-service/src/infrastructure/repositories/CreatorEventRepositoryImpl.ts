import { CreatorEvent, EventType } from "../../domain/models/CreatorEvent";
import { CreatorEventRepository } from "../../domain/repositories/CreatorEventRepository";
import DatabaseConnection from "../database/DatabaseConnection";
import { v4 as uuidv4 } from "uuid";

export class CreatorEventRepositoryImpl implements CreatorEventRepository {
  private db: DatabaseConnection;

  constructor() {
    this.db = DatabaseConnection.getInstance();
  }

  async findById(id: string): Promise<CreatorEvent | null> {
    const query = `
      SELECT id, creator_id, video_id, post_id, event_type, metric_values, timestamp
      FROM creator_events
      WHERE id = $1
    `;

    const result = await this.db.query(query, [id]);

    if (result.rows.length === 0) {
      return null;
    }

    const row = result.rows[0];
    return {
      id: row.id,
      creatorId: row.creator_id,
      videoId: row.video_id,
      postId: row.post_id,
      eventType: row.event_type as EventType,
      metricValues: row.metric_values,
      timestamp: new Date(row.timestamp),
    };
  }

  async findByCreatorId(
    creatorId: string,
    limit: number = 100,
    offset: number = 0,
  ): Promise<CreatorEvent[]> {
    const query = `
      SELECT id, creator_id, video_id, post_id, event_type, metric_values, timestamp
      FROM creator_events
      WHERE creator_id = $1
      ORDER BY timestamp DESC
      LIMIT $2 OFFSET $3
    `;

    const result = await this.db.query(query, [creatorId, limit, offset]);

    return result.rows.map((row) => ({
      id: row.id,
      creatorId: row.creator_id,
      videoId: row.video_id,
      postId: row.post_id,
      eventType: row.event_type as EventType,
      metricValues: row.metric_values,
      timestamp: new Date(row.timestamp),
    }));
  }

  async findByEventType(eventType: EventType): Promise<CreatorEvent[]> {
    const query = `
      SELECT id, creator_id, video_id, post_id, event_type, metric_values, timestamp
      FROM creator_events
      WHERE event_type = $1
      ORDER BY timestamp DESC
    `;

    const result = await this.db.query(query, [eventType]);

    return result.rows.map((row) => ({
      id: row.id,
      creatorId: row.creator_id,
      videoId: row.video_id,
      postId: row.post_id,
      eventType: row.event_type as EventType,
      metricValues: row.metric_values,
      timestamp: new Date(row.timestamp),
    }));
  }

  async create(
    event: Omit<CreatorEvent, "id" | "timestamp">,
  ): Promise<CreatorEvent> {
    const id = uuidv4();
    const timestamp = new Date();

    const query = `
      INSERT INTO creator_events (id, creator_id, video_id, post_id, event_type, metric_values, timestamp)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      RETURNING id, creator_id, video_id, post_id, event_type, metric_values, timestamp
    `;

    const values = [
      id,
      event.creatorId,
      event.videoId,
      event.postId,
      event.eventType,
      event.metricValues,
      timestamp,
    ];

    const result = await this.db.query(query, values);
    const row = result.rows[0];

    return {
      id: row.id,
      creatorId: row.creator_id,
      videoId: row.video_id,
      postId: row.post_id,
      eventType: row.event_type as EventType,
      metricValues: row.metric_values,
      timestamp: new Date(row.timestamp),
    };
  }

  async delete(id: string): Promise<boolean> {
    const query = "DELETE FROM creator_events WHERE id = $1";
    const result = await this.db.query(query, [id]);
    return (result.rowCount || 0) > 0;
  }

  async findEventsAfter(
    creatorId: string,
    timestamp: Date,
  ): Promise<CreatorEvent[]> {
    const query = `
      SELECT id, creator_id, video_id, post_id, event_type, metric_values, timestamp
      FROM creator_events
      WHERE creator_id = $1 AND timestamp > $2
      ORDER BY timestamp ASC
    `;

    const result = await this.db.query(query, [creatorId, timestamp]);

    return result.rows.map((row) => ({
      id: row.id,
      creatorId: row.creator_id,
      videoId: row.video_id,
      postId: row.post_id,
      eventType: row.event_type as EventType,
      metricValues: row.metric_values,
      timestamp: new Date(row.timestamp),
    }));
  }
}
