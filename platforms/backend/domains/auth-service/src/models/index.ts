// Account model
export interface Account {
  id: string;
  phone?: string;
  email?: string;
  passwordHash: string;
  isVerified: boolean;
  kycStatus: 'none' | 'pending' | 'verified' | 'rejected';
  accountTtl?: Date;
  createdAt: Date;
  updatedAt: Date;
}

// Persona model
export interface Persona {
  id: string;
  accountId: string;
  name: string;
  handle: string;
  avatar?: string;
  bio?: string;
  type: 'public' | 'close_circle' | 'anonymous' | 'custom';
  visibility: 'public' | 'restricted' | 'invite_only' | 'anonymous';
  surfaces: string[];
  privacySettings: Record<string, any>;
  createdAt: Date;
  updatedAt: Date;
}

// Session model
export interface Session {
  id: string;
  accountId: string;
  personaId: string;
  context: string;
  deviceId?: string;
  userAgent?: string;
  ip?: string;
  createdAt: Date;
  expiresAt: Date;
}

// AuthToken model
export interface AuthToken {
  id: string;
  accountId: string;
  token: string;
  type: 'access' | 'refresh' | 'session';
  expiresAt: Date;
  createdAt: Date;
  lastUsedAt?: Date;
}