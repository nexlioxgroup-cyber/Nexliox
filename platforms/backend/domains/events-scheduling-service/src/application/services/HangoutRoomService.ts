import { HangoutRoom, HangoutRoomStatus, HangoutRoomType } from '../../domain/models/HangoutRoom';

export interface HangoutRoomService {
  getRoom(id: string): Promise<HangoutRoom | null>;
  getRoomsByLocation(latitude: number, longitude: number, radiusInKm: number): Promise<HangoutRoom[]>;
  getRoomsByType(roomType: HangoutRoomType): Promise<HangoutRoom[]>;
  getRoomsByStatus(status: HangoutRoomStatus): Promise<HangoutRoom[]>;
  getRoomsByHost(hostId: string): Promise<HangoutRoom[]>;
  getRoomsByTags(tags: string[]): Promise<HangoutRoom[]>;
  createRoom(room: Omit<HangoutRoom, 'id' | 'createdAt' | 'updatedAt'>): Promise<HangoutRoom>;
  updateRoom(id: string, room: Partial<HangoutRoom>): Promise<HangoutRoom>;
  deleteRoom(id: string): Promise<boolean>;
  activateRoom(id: string): Promise<HangoutRoom>;
  closeRoom(id: string): Promise<HangoutRoom>;
  joinRoom(roomId: string, userId: string): Promise<HangoutRoom>;
  leaveRoom(roomId: string, userId: string): Promise<HangoutRoom>;
}