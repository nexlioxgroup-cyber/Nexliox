import { PaidSkillRoom, UserSkillRoomAccess } from '../../domain/models';

export interface PaidSkillRoomService {
  // Create a new paid skill room
  createSkillRoom(name: string, description: string, priceInCoins: number, priceInInr: number, accessType: string, durationMinutes?: number): Promise<PaidSkillRoom>;
  
  // Get all active skill rooms
  getActiveSkillRooms(): Promise<PaidSkillRoom[]>;
  
  // Get skill room by ID
  getSkillRoomById(skillRoomId: string): Promise<PaidSkillRoom | null>;
  
  // Purchase access to a skill room using coins
  purchaseSkillRoomWithCoins(userId: string, skillRoomId: string): Promise<UserSkillRoomAccess>;
  
  // Purchase access to a skill room using INR
  purchaseSkillRoomWithInr(userId: string, skillRoomId: string, paymentDetails?: Record<string, any>): Promise<UserSkillRoomAccess>;
  
  // Get user's skill room access
  getUserSkillRoomAccess(userId: string): Promise<UserSkillRoomAccess[]>;
  
  // Check if user has access to a specific skill room
  hasUserAccessToSkillRoom(userId: string, skillRoomId: string): Promise<boolean>;
  
  // Validate purchase
  validatePurchase(userId: string, skillRoomId: string, purchaseType: string): Promise<{isValid: boolean, message?: string}>;
}