import { PaidSkillRoom, UserSkillRoomAccess } from '../models';

export interface PaidSkillRoomRepository {
  createSkillRoom(skillRoom: Omit<PaidSkillRoom, 'id' | 'createdAt' | 'updatedAt'>): Promise<PaidSkillRoom>;
  findSkillRoomById(id: string): Promise<PaidSkillRoom | null>;
  findActiveSkillRooms(): Promise<PaidSkillRoom[]>;
  updateSkillRoom(id: string, updates: Partial<PaidSkillRoom>): Promise<PaidSkillRoom>;
  deleteSkillRoom(id: string): Promise<void>;
  
  createUserSkillRoomAccess(access: Omit<UserSkillRoomAccess, 'id' | 'createdAt'>): Promise<UserSkillRoomAccess>;
  findUserSkillRoomAccess(userId: string): Promise<UserSkillRoomAccess[]>;
  findUserSkillRoomAccessById(id: string): Promise<UserSkillRoomAccess | null>;
  findUserAccessToSkillRoom(userId: string, skillRoomId: string): Promise<UserSkillRoomAccess | null>;
  updateUserSkillRoomAccess(id: string, updates: Partial<UserSkillRoomAccess>): Promise<UserSkillRoomAccess>;
  deleteUserSkillRoomAccess(id: string): Promise<void>;
}