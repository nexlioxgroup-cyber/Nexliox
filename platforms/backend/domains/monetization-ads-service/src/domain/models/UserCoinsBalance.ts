export interface UserCoinsBalance {
  id: string;
  userId: string;
  totalCoins: number;
  availableCoins: number;  // Available for spending
  lockedCoins: number;     // Locked coins (e.g., from unclaimed rewards)
  createdAt: Date;
  updatedAt: Date;
}

export interface UpdateCoinsRequest {
  userId: string;
  amount: number;         // Positive to add, negative to subtract
  reason: string;
  sourceType: string;
  sourceId?: string;
  metadata?: Record<string, any>;
}