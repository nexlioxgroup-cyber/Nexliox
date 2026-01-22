import { Schedule, ScheduleStatus } from "../../domain/models/Schedule";
import { ScheduleRepository } from "../../domain/repositories/ScheduleRepository";
import DatabaseConnection from "../database/DatabaseConnection";
import { v4 as uuidv4 } from "uuid";

export class ScheduleRepositoryImpl implements ScheduleRepository {
  private db: DatabaseConnection;

  constructor() {
    this.db = DatabaseConnection.getInstance();
  }

  async findById(id: string): Promise<Schedule | null> {
    const query = `
      SELECT id, creator_id, post_spec, scheduled_at, status, schedule_token, created_at, updated_at
      FROM schedules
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
      postSpec: row.post_spec,
      scheduledAt: new Date(row.scheduled_at),
      status: row.status as ScheduleStatus,
      scheduleToken: row.schedule_token,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at),
    };
  }

  async findByCreatorId(creatorId: string): Promise<Schedule[]> {
    const query = `
      SELECT id, creator_id, post_spec, scheduled_at, status, schedule_token, created_at, updated_at
      FROM schedules
      WHERE creator_id = $1
      ORDER BY scheduled_at ASC
    `;

    const result = await this.db.query(query, [creatorId]);

    return result.rows.map((row) => ({
      id: row.id,
      creatorId: row.creator_id,
      postSpec: row.post_spec,
      scheduledAt: new Date(row.scheduled_at),
      status: row.status as ScheduleStatus,
      scheduleToken: row.schedule_token,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at),
    }));
  }

  async findByScheduleToken(token: string): Promise<Schedule | null> {
    const query = `
      SELECT id, creator_id, post_spec, scheduled_at, status, schedule_token, created_at, updated_at
      FROM schedules
      WHERE schedule_token = $1
    `;

    const result = await this.db.query(query, [token]);

    if (result.rows.length === 0) {
      return null;
    }

    const row = result.rows[0];
    return {
      id: row.id,
      creatorId: row.creator_id,
      postSpec: row.post_spec,
      scheduledAt: new Date(row.scheduled_at),
      status: row.status as ScheduleStatus,
      scheduleToken: row.schedule_token,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at),
    };
  }

  async create(
    schedule: Omit<Schedule, "id" | "createdAt" | "updatedAt">,
  ): Promise<Schedule> {
    const id = uuidv4();
    const now = new Date();

    const query = `
      INSERT INTO schedules (id, creator_id, post_spec, scheduled_at, status, schedule_token, created_at, updated_at)
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
      RETURNING id, creator_id, post_spec, scheduled_at, status, schedule_token, created_at, updated_at
    `;

    const values = [
      id,
      schedule.creatorId,
      schedule.postSpec,
      schedule.scheduledAt,
      schedule.status,
      schedule.scheduleToken,
      now,
      now,
    ];

    const result = await this.db.query(query, values);
    const row = result.rows[0];

    return {
      id: row.id,
      creatorId: row.creator_id,
      postSpec: row.post_spec,
      scheduledAt: new Date(row.scheduled_at),
      status: row.status as ScheduleStatus,
      scheduleToken: row.schedule_token,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at),
    };
  }

  async update(id: string, updates: Partial<Schedule>): Promise<Schedule> {
    const now = new Date();
    const fields: string[] = [];
    const values: any[] = [];
    let paramCount = 1;

    // Build dynamic update query
    if (updates.creatorId !== undefined) {
      fields.push(`creator_id = $${paramCount}`);
      values.push(updates.creatorId);
      paramCount++;
    }

    if (updates.postSpec !== undefined) {
      fields.push(`post_spec = $${paramCount}`);
      values.push(updates.postSpec);
      paramCount++;
    }

    if (updates.scheduledAt !== undefined) {
      fields.push(`scheduled_at = $${paramCount}`);
      values.push(updates.scheduledAt);
      paramCount++;
    }

    if (updates.status !== undefined) {
      fields.push(`status = $${paramCount}`);
      values.push(updates.status);
      paramCount++;
    }

    if (updates.scheduleToken !== undefined) {
      fields.push(`schedule_token = $${paramCount}`);
      values.push(updates.scheduleToken);
      paramCount++;
    }

    fields.push(`updated_at = $${paramCount}`);
    values.push(now);
    values.push(id); // for WHERE clause

    const query = `
      UPDATE schedules
      SET ${fields.join(", ")}
      WHERE id = $${paramCount}
      RETURNING id, creator_id, post_spec, scheduled_at, status, schedule_token, created_at, updated_at
    `;

    const result = await this.db.query(query, values);

    if (result.rows.length === 0) {
      throw new Error("Schedule not found");
    }

    const row = result.rows[0];
    return {
      id: row.id,
      creatorId: row.creator_id,
      postSpec: row.post_spec,
      scheduledAt: new Date(row.scheduled_at),
      status: row.status as ScheduleStatus,
      scheduleToken: row.schedule_token,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at),
    };
  }

  async updateStatus(id: string, status: ScheduleStatus): Promise<Schedule> {
    return this.update(id, { status });
  }

  async delete(id: string): Promise<boolean> {
    const query = "DELETE FROM schedules WHERE id = $1";
    const result = await this.db.query(query, [id]);
    return (result.rowCount || 0) > 0;
  }

  async findScheduledBefore(date: Date): Promise<Schedule[]> {
    const query = `
      SELECT id, creator_id, post_spec, scheduled_at, status, schedule_token, created_at, updated_at
      FROM schedules
      WHERE scheduled_at <= $1 AND status = 'scheduled'
      ORDER BY scheduled_at ASC
    `;

    const result = await this.db.query(query, [date]);

    return result.rows.map((row) => ({
      id: row.id,
      creatorId: row.creator_id,
      postSpec: row.post_spec,
      scheduledAt: new Date(row.scheduled_at),
      status: row.status as ScheduleStatus,
      scheduleToken: row.schedule_token,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at),
    }));
  }
}
