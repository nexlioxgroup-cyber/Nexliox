import { PaidSkillRoom, UserSkillRoomAccess, AccessType, PurchaseType, UpdateCoinsRequest, CoinSourceType, UserCoinsBalance } from '../../domain/models';
import { PaidSkillRoomService } from './PaidSkillRoomService';
import { PaidSkillRoomRepository } from '../../domain/repositories/PaidSkillRoomRepository';
import { CoinEarningsService } from './CoinEarningsService';
import { UserCoinsBalanceRepository } from '../../domain/repositories/UserCoinsBalanceRepository';
import { metrics } from '@opentelemetry/api';

// Get a meter for our service
const meter = metrics.getMeter('monetization-ads-service');

// Create metrics
const skillRoomPurchasesCounter = meter.createCounter('skill_room_purchases_total', {
  description: 'Total number of skill room purchases'
});

const skillRoomRevenueCounter = meter.createCounter('skill_room_revenue_total', {
  description: 'Total revenue from skill room purchases'
});

export class PaidSkillRoomServiceImpl implements PaidSkillRoomService {
  constructor(
    private paidSkillRoomRepository: PaidSkillRoomRepository,
    private coinEarningsService: CoinEarningsService,
    private userCoinsBalanceRepository: UserCoinsBalanceRepository
  ) {}

  async createSkillRoom(name: string, description: string, priceInCoins: number, priceInInr: number, accessType: string, durationMinutes?: number): Promise<PaidSkillRoom> {
    return this.paidSkillRoomRepository.createSkillRoom({
      name,
      description,
      priceInCoins,
      priceInInr,
      accessType,
      durationMinutes,
      metadata: {},
      isActive: true
    });
  }

  async getActiveSkillRooms(): Promise<PaidSkillRoom[]> {
    return this.paidSkillRoomRepository.findActiveSkillRooms();
  }

  async getSkillRoomById(skillRoomId: string): Promise<PaidSkillRoom | null> {
    return this.paidSkillRoomRepository.findSkillRoomById(skillRoomId);
  }

  async purchaseSkillRoomWithCoins(userId: string, skillRoomId: string): Promise<UserSkillRoomAccess> {
    const skillRoom = await this.paidSkillRoomRepository.findSkillRoomById(skillRoomId);
    if (!skillRoom) {
      throw new Error(`Skill room with ID ${skillRoomId} not found`);
    }

    const validation = await this.validatePurchase(userId, skillRoomId, PurchaseType.COINS);
    if (!validation.isValid) {
      throw new Error(validation.message || 'Invalid purchase request');
    }

    // Check if user has sufficient coins
    const userBalance = await this.userCoinsBalanceRepository.findByUserId(userId);
    if (!userBalance || userBalance.availableCoins < skillRoom.priceInCoins) {
      throw new Error(`Insufficient coins. Available: ${userBalance?.availableCoins || 0}, Required: ${skillRoom.priceInCoins}`);
    }

    // Calculate access end time if duration is specified
    let accessEnd: Date | undefined;
    if (skillRoom.durationMinutes) {
      accessEnd = new Date(Date.now() + skillRoom.durationMinutes * 60 * 1000);
    }

    // Create user access record
    const userAccess = await this.paidSkillRoomRepository.createUserSkillRoomAccess({
      userId,
      skillRoomId,
      purchaseType: PurchaseType.COINS,
      purchaseAmount: skillRoom.priceInInr,
      coinsSpent: skillRoom.priceInCoins,
      accessStart: new Date(),
      accessEnd,
      isActive: true
    });

    // Deduct coins from user's balance
    const updateCoinsRequest: UpdateCoinsRequest = {
      userId,
      amount: -skillRoom.priceInCoins, // Negative to deduct coins
      reason: `Purchase skill room: ${skillRoom.name}`,
      sourceType: CoinSourceType.SKILL_ROOM,
      sourceId: skillRoomId
    };
    
    await this.coinEarningsService.updateUserBalance(updateCoinsRequest);

    // Record metrics
    skillRoomPurchasesCounter.add(1, { 
      purchase_type: PurchaseType.COINS,
      skill_room_id: skillRoomId,
      user_id: userId 
    });
    
    skillRoomRevenueCounter.add(skillRoom.priceInInr, { 
      purchase_type: PurchaseType.COINS,
      skill_room_id: skillRoomId 
    });

    return userAccess;
  }

  async purchaseSkillRoomWithInr(userId: string, skillRoomId: string, paymentDetails?: Record<string, any>): Promise<UserSkillRoomAccess> {
    const skillRoom = await this.paidSkillRoomRepository.findSkillRoomById(skillRoomId);
    if (!skillRoom) {
      throw new Error(`Skill room with ID ${skillRoomId} not found`);
    }

    const validation = await this.validatePurchase(userId, skillRoomId, PurchaseType.INR);
    if (!validation.isValid) {
      throw new Error(validation.message || 'Invalid purchase request');
    }

    // Calculate access end time if duration is specified
    let accessEnd: Date | undefined;
    if (skillRoom.durationMinutes) {
      accessEnd = new Date(Date.now() + skillRoom.durationMinutes * 60 * 1000);
    }

    // Create user access record
    const userAccess = await this.paidSkillRoomRepository.createUserSkillRoomAccess({
      userId,
      skillRoomId,
      purchaseType: PurchaseType.INR,
      purchaseAmount: skillRoom.priceInInr,
      coinsSpent: undefined, // No coins spent when paying with INR
      accessStart: new Date(),
      accessEnd,
      isActive: true
    });

    // Record metrics
    skillRoomPurchasesCounter.add(1, { 
      purchase_type: PurchaseType.INR,
      skill_room_id: skillRoomId,
      user_id: userId 
    });
    
    skillRoomRevenueCounter.add(skillRoom.priceInInr, { 
      purchase_type: PurchaseType.INR,
      skill_room_id: skillRoomId 
    });

    return userAccess;
  }

  async getUserSkillRoomAccess(userId: string): Promise<UserSkillRoomAccess[]> {
    return this.paidSkillRoomRepository.findUserSkillRoomAccess(userId);
  }

  async hasUserAccessToSkillRoom(userId: string, skillRoomId: string): Promise<boolean> {
    const access = await this.paidSkillRoomRepository.findUserAccessToSkillRoom(userId, skillRoomId);
    return access !== null && access.isActive;
  }

  async validatePurchase(userId: string, skillRoomId: string, purchaseType: string): Promise<{isValid: boolean, message?: string}> {
    const skillRoom = await this.paidSkillRoomRepository.findSkillRoomById(skillRoomId);
    if (!skillRoom) {
      return { isValid: false, message: `Skill room with ID ${skillRoomId} not found` };
    }

    if (!skillRoom.isActive) {
      return { isValid: false, message: 'Skill room is not active' };
    }

    if (purchaseType === PurchaseType.COINS) {
      // Check if user has sufficient coins
      const userBalance = await this.userCoinsBalanceRepository.findByUserId(userId);
      if (!userBalance || userBalance.availableCoins < skillRoom.priceInCoins) {
        return { isValid: false, message: `Insufficient coins. Available: ${userBalance?.availableCoins || 0}, Required: ${skillRoom.priceInCoins}` };
      }
    } else if (purchaseType === PurchaseType.INR) {
      // For INR purchases, we assume payment validation happens externally
      // Here we just check if the skill room has an INR price
      if (skillRoom.priceInInr <= 0) {
        return { isValid: false, message: 'Skill room does not have a valid INR price' };
      }
    } else {
      return { isValid: false, message: `Invalid purchase type: ${purchaseType}` };
    }

    return { isValid: true };
  }
}