import { Pool } from "pg";
import { Room } from "../../domain/models/Room";
import { RoomRepository } from "../../domain/repositories/RoomRepository";
import { PostgreSQLRepository } from "./PostgreSQLRepository";

export class PostgreSQLRoomRepository
  extends PostgreSQLRepository
  implements RoomRepository
{
  async create(room: Omit<Room, "id" | "createdAt">): Promise<Room> {
    const sql = `
      INSERT INTO rooms (name, host_id, type, conversation_id, participants, expires_at, active, metadata, is_one_tap, latitude, longitude, radius)
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)
      RETURNING *
    `;

    const params = [
      room.name,
      room.hostId,
      room.type,
      room.conversationId,
      JSON.stringify(room.participants || []),
      room.expiresAt,
      room.active,
      JSON.stringify(room.metadata || {}),
      room.isOneTap || false,
      room.latitude || null,
      room.longitude || null,
      room.radius || null,
    ];

    const result = await this.query(sql, params);
    return this.mapToCamelCase(result.rows[0]);
  }

  async findById(id: string): Promise<Room | null> {
    const sql = `SELECT * FROM rooms WHERE id = $1`;
    const res = await this.query(sql, [id]);
    if (res.rows.length === 0) return null;
    return this.mapToCamelCase(res.rows[0]);
  }

  async findActiveRooms(): Promise<Room[]> {
    const sql = `SELECT * FROM rooms WHERE active = true ORDER BY created_at DESC`;
    const res = await this.query(sql, []);
    return this.mapToCamelCase(res.rows);
  }

  async update(id: string, updates: Partial<Room>): Promise<Room> {
    const fields: string[] = [];
    const params: any[] = [];
    let idx = 1;

    if (updates.name !== undefined) {
      fields.push(`name = $${idx++}`);
      params.push(updates.name);
    }
    if (updates.hostId !== undefined) {
      fields.push(`host_id = $${idx++}`);
      params.push(updates.hostId);
    }
    if (updates.type !== undefined) {
      fields.push(`type = $${idx++}`);
      params.push(updates.type);
    }
    if (updates.participants !== undefined) {
      fields.push(`participants = $${idx++}`);
      params.push(JSON.stringify(updates.participants));
    }
    if (updates.expiresAt !== undefined) {
      fields.push(`expires_at = $${idx++}`);
      params.push(updates.expiresAt);
    }
    if (updates.active !== undefined) {
      fields.push(`active = $${idx++}`);
      params.push(updates.active);
    }
    if (updates.metadata !== undefined) {
      fields.push(`metadata = $${idx++}`);
      params.push(JSON.stringify(updates.metadata));
    }
    if (updates.isOneTap !== undefined) {
      fields.push(`is_one_tap = $${idx++}`);
      params.push(updates.isOneTap);
    }
    if (updates.latitude !== undefined) {
      fields.push(`latitude = $${idx++}`);
      params.push(updates.latitude);
    }
    if (updates.longitude !== undefined) {
      fields.push(`longitude = $${idx++}`);
      params.push(updates.longitude);
    }
    if (updates.radius !== undefined) {
      fields.push(`radius = $${idx++}`);
      params.push(updates.radius);
    }

    params.push(id);

    const sql = `
      UPDATE rooms
      SET ${fields.join(", ")}
      WHERE id = $${idx}
      RETURNING *
    `;

    const res = await this.query(sql, params);
    return this.mapToCamelCase(res.rows[0]);
  }

  async expireRoomsDue(now: Date): Promise<Room[]> {
    const sql = `
      UPDATE rooms
      SET active = false
      WHERE active = true AND expires_at IS NOT NULL AND expires_at < $1
      RETURNING *
    `;

    const res = await this.query(sql, [now]);
    return this.mapToCamelCase(res.rows);
  }

  async findRoomsByLocation(lat: number, lng: number, radiusMeters: number): Promise<Room[]> {
    // Use haversine formula in SQL for better accuracy and respect room's own radius setting
    // Also respect metadata.discovery: only include rooms that are discoverable (metadata->>'discoverable' is null or 'true')
    const distanceExpr = `(6371000 * acos(cos(radians($1)) * cos(radians(latitude)) * cos(radians(longitude) - radians($2)) + sin(radians($1)) * sin(radians(latitude))))`;

    const sql = `
      SELECT *, ${distanceExpr} as distance_m
      FROM rooms
      WHERE active = true
        AND latitude IS NOT NULL
        AND longitude IS NOT NULL
        AND (metadata->>'discoverable' IS NULL OR metadata->>'discoverable' = 'true')
        AND (
          ${distanceExpr} <= $3
          OR (radius IS NOT NULL AND radius >= ${distanceExpr})
        )
      ORDER BY distance_m ASC
    `;

    const res = await this.query(sql, [lat, lng, radiusMeters, lat, lng, lat, lng]);
    return this.mapToCamelCase(res.rows);
  }
}
