import { Room } from "../../domain/models/Room";
import { RoomRepository } from "../../domain/repositories/RoomRepository";
import { v4 as uuidv4 } from 'uuid';

export class RoomService {
  private repo: RoomRepository;
  private static DEFAULT_TTL_SECONDS = 5 * 60; // 5 minutes
  private static MAX_TTL_SECONDS = 24 * 60 * 60; // 24 hours

  constructor(repo: RoomRepository) {
    this.repo = repo;
  }

  public async createRoom(data: Omit<Room, 'id' | 'createdAt'>): Promise<Room> {
    const now = new Date();
    // Determine expiresAt: if provided, enforce max TTL; otherwise use default TTL
    let expiresAt: Date | undefined = undefined;
    if (data.expiresAt) {
      const provided = typeof data.expiresAt === 'string' ? new Date(data.expiresAt) : data.expiresAt;
      const maxAllowed = new Date(now.getTime() + RoomService.MAX_TTL_SECONDS * 1000);
      expiresAt = provided > maxAllowed ? maxAllowed : provided;
    } else {
      expiresAt = new Date(now.getTime() + RoomService.DEFAULT_TTL_SECONDS * 1000);
    }

    const toCreate = {
      ...data,
      expiresAt,
      active: data.active !== undefined ? data.active : true,
    };
    return await this.repo.create(toCreate);
  }

  public async closeRoom(id: string): Promise<Room | null> {
    const existing = await this.repo.findById(id);
    if (!existing) return null;
    const updated = await this.repo.update(id, { active: false });
    return updated;
  }

  public async getActiveRoomsNearLocation(lat: number, lng: number, radiusMeters: number) {
    return await this.repo.findRoomsByLocation(lat, lng, radiusMeters);
  }

  public async expireDueRooms(now: Date) {
    return await this.repo.expireRoomsDue(now);
  }

  private static MAX_JOIN_TOKEN_TTL_SECONDS = 15 * 60; // 15 minutes

  public async generateJoinToken(roomId: string, ttlSeconds: number = 300) {
    const room = await this.repo.findById(roomId);
    if (!room) throw new Error('Room not found');
    if (!room.isOneTap) throw new Error('Join tokens allowed only for one-tap rooms');

    const effectiveTtl = Math.min(ttlSeconds, RoomService.MAX_JOIN_TOKEN_TTL_SECONDS);
    const token = uuidv4();
    const expiresAt = new Date(Date.now() + effectiveTtl * 1000);
    const updated = await this.repo.update(roomId, {
      metadata: { ...(room.metadata || {}), joinToken: token, joinTokenExpiresAt: expiresAt.toISOString() }
    });
    return { token, expiresAt, room: updated };
  }

  public async validateJoinToken(roomId: string, token: string): Promise<boolean> {
    const room = await this.repo.findById(roomId);
    if (!room || !room.metadata) return false;
    const joinToken = room.metadata.joinToken;
    const expires = room.metadata.joinTokenExpiresAt ? new Date(room.metadata.joinTokenExpiresAt) : null;
    if (!joinToken || !expires) return false;
    if (joinToken !== token) return false;
    if (expires < new Date()) return false;
    // Optionally invalidate token after use
    await this.repo.update(roomId, { metadata: { ...room.metadata, joinToken: null, joinTokenExpiresAt: null } });
    return true;
  }
}
