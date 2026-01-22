export interface SuperChat {
  id: string;
  videoId: string;
  userId: string;
  amount: number;
  currency: string;
  message: string;
  timestamp: Date;
  isSticker: boolean;
  stickerId?: string;
  paymentIntentId?: string;
  status?: 'pending' | 'completed' | 'failed' | 'refunded';
  
  // Metadata
  createdAt: Date;
  updatedAt: Date;
}

export interface Tip {
  id: string;
  videoId: string;
  fromUserId: string;
  toUserId: string;
  amount: number;
  currency: string;
  message: string;
  timestamp: Date;
  paymentIntentId?: string;
  status?: 'pending' | 'completed' | 'failed' | 'refunded';
  
  // Metadata
  createdAt: Date;
  updatedAt: Date;
}