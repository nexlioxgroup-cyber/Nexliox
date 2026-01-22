export interface Draft {
  id: string;
  userId: string;
  spec: Record<string, any>;
  version: number;
  createdAt: Date;
  updatedAt: Date;
  expiresAt: Date;
}