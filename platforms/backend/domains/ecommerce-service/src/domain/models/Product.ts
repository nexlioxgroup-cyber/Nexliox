/**
 * Product domain model representing items in the marketplace
 */
export enum ProductType {
  Physical = 'physical',
  Digital = 'digital',
  SkillRoom = 'skill_room',
  Service = 'service',
  CommunityFeature = 'community_feature'
}

export class Product {
  constructor(
    public readonly id: string,
    public name: string,
    public description: string,
    public mediaRefs: string[], // JSONB in database
    public price: number,
    public inventoryCount: number,
    public aiModerationScore: number,
    public categoryId: string,
    public readonly sellerId: string,
    public readonly createdAt: Date,
    public updatedAt: Date,
    public productType: ProductType = ProductType.Physical,
    public metadata?: Record<string, any>, // Additional metadata for different product types
    public isCommunityDriven: boolean = false, // For community-driven feature drops
    public communityVotes: number = 0, // For community-driven feature drops
    public isSkillRoom: boolean = false, // For skill rooms
    public skillRoomDetails?: {
      duration?: number, // Duration in minutes
      maxParticipants?: number,
      scheduledTime?: Date,
      instructorId?: string
    }
  ) {
    // Validate required fields
    if (!id || !name || !sellerId) {
      throw new Error('Product must have id, name, and sellerId');
    }
    
    if (price < 0) {
      throw new Error('Product price cannot be negative');
    }
    
    if (inventoryCount < 0) {
      throw new Error('Product inventory count cannot be negative');
    }
    
    if (aiModerationScore < 0 || aiModerationScore > 1) {
      throw new Error('AI moderation score must be between 0 and 1');
    }
    
    if (this.communityVotes < 0) {
      throw new Error('Community votes cannot be negative');
    }
    
    if (this.productType === ProductType.SkillRoom) {
      this.isSkillRoom = true;
    }
  }

  /**
   * Update product inventory
   * @param newInventoryCount The new inventory count
   */
  updateInventory(newInventoryCount: number): void {
    if (newInventoryCount < 0) {
      throw new Error('Inventory count cannot be negative');
    }
    this.inventoryCount = newInventoryCount;
  }

  /**
   * Update product price
   * @param newPrice The new price
   */
  updatePrice(newPrice: number): void {
    if (newPrice < 0) {
      throw new Error('Price cannot be negative');
    }
    this.price = newPrice;
  }

  /**
   * Check if product is in stock
   */
  isInStock(): boolean {
    return this.inventoryCount > 0;
  }

  /**
   * Check if product needs moderation
   */
  needsModeration(): boolean {
    return this.aiModerationScore < 0.8;
  }

  /**
   * Add a community vote for this product
   */
  addCommunityVote(): void {
    this.communityVotes += 1;
    this.updatedAt = new Date();
  }

  /**
   * Check if this product is a skill room
   */
  isSkillRoomType(): boolean {
    return this.productType === ProductType.SkillRoom;
  }

  /**
   * Check if this product is community-driven
   */
  isCommunityFeature(): boolean {
    return this.isCommunityDriven || this.productType === ProductType.CommunityFeature;
  }

  /**
   * Update skill room details
   */
  updateSkillRoomDetails(details: {
    duration?: number,
    maxParticipants?: number,
    scheduledTime?: Date,
    instructorId?: string
  }): void {
    if (!this.skillRoomDetails) {
      this.skillRoomDetails = {};
    }
    
    if (details.duration !== undefined) {
      this.skillRoomDetails.duration = details.duration;
    }
    
    if (details.maxParticipants !== undefined) {
      this.skillRoomDetails.maxParticipants = details.maxParticipants;
    }
    
    if (details.scheduledTime !== undefined) {
      this.skillRoomDetails.scheduledTime = details.scheduledTime;
    }
    
    if (details.instructorId !== undefined) {
      this.skillRoomDetails.instructorId = details.instructorId;
    }
    
    this.updatedAt = new Date();
  }

  /**
   * Check if this product is bookable (e.g., skill rooms)
   */
  isBookable(): boolean {
    return this.productType === ProductType.SkillRoom || this.productType === ProductType.Service;
  }
}