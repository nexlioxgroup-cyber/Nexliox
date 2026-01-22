import { Room } from "../models/Room";

export interface RoomRepository {
  create(room: Omit<Room, "id" | "createdAt">): Promise<Room>;
  findById(id: string): Promise<Room | null>;
  findActiveRooms(): Promise<Room[]>;
  update(id: string, updates: Partial<Room>): Promise<Room>;
  expireRoomsDue(now: Date): Promise<Room[]>; // marks them expired and returns list
  findRoomsByLocation(lat: number, lng: number, radiusMeters: number): Promise<Room[]>;
}
