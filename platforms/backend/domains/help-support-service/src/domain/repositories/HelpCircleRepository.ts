import { HelpCircle } from '../models/HelpCircle';

export interface HelpCircleRepository {
  create(circleData: Omit<HelpCircle, 'id' | 'createdAt' | 'updatedAt'>): Promise<HelpCircle>;
  findById(id: string): Promise<HelpCircle | null>;
  findByName(name: string): Promise<HelpCircle | null>;
  findByOwnerId(ownerId: string): Promise<HelpCircle[]>;
  findByMemberId(memberId: string): Promise<HelpCircle[]>;
  findByLocation(latitude: number, longitude: number, radius: number): Promise<HelpCircle[]>;
  update(id: string, updates: Partial<HelpCircle>): Promise<HelpCircle>;
  delete(id: string): Promise<void>;
  addMember(circleId: string, userId: string): Promise<HelpCircle>;
  removeMember(circleId: string, userId: string): Promise<HelpCircle>;
  findAll(): Promise<HelpCircle[]>;
}