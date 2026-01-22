export interface Template {
  id: string;
  ownerId: string;
  name: string;
  description?: string;
  public: boolean;
  usageCount: number;
  rating?: number;
  ratingCount?: number;
  category?: string;
  tags?: string[];
  metadata?: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
}