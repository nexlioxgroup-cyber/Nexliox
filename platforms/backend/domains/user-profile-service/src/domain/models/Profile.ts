import { KYCLevel } from './KYCRequest';
import { ProfileVisibility } from './PrivacyFlag';
import { PersonaType } from './Persona';

export { KYCLevel } from './KYCRequest';
export { ProfileVisibility } from './PrivacyFlag';
export { PersonaType } from './Persona';

export interface Profile {
  id: string;
  userId: string;
  personaId?: string; // Reference to the persona this profile belongs to
  displayName: string;
  handle: string;
  bio: string;
  avatarRef: string;
  privacyFlags: {
    searchVisibility: boolean;
    profileVisibility: ProfileVisibility;
    contactVisibility: ProfileVisibility;
  };
  metricsSnapshot: {
    followersCount: number;
    followingCount: number;
    postsCount: number;
    reputationScore: number;
  };
  preferences?: {
    language?: string;
    timezone?: string;
    notificationSettings?: {
      email: boolean;
      push: boolean;
      sms: boolean;
    };
    theme?: 'light' | 'dark';
  };
  version: number;
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date;
}

export interface ProfileVersion {
  id: string;
  profileId: string;
  deltaJson: any; // JSON representation of changes
  version: number;
  createdAt: Date;
}

export interface KYCRequest {
  id: string;
  userId: string;
  providerId: string; // Jumio, Trulioo, Onfido, etc.
  kycLevel: KYCLevel; // Add KYC level field
  status: 'pending' | 'submitted' | 'verified' | 'rejected' | 'failed';
  resultMeta: any; // Provider-specific result data
  createdAt: Date;
  updatedAt: Date;
}

export interface PayoutAccount {
  id: string;
  userId: string;
  encryptedAccountDataRef: string; // Reference to encrypted account data in secure storage
  accountType: string; // bank, paypal, stripe, etc.
  status: 'active' | 'inactive' | 'suspended';
  createdAt: Date;
  updatedAt: Date;
}

export interface ReservedHandle {
  id: string;
  handle: string;
  reservedByAdmin: boolean;
  reservedUntil?: Date;
  createdAt: Date;
}

export interface Following {
  id: string;
  followerId: string; // User ID of the follower
  followingId: string; // User ID of the user being followed
  createdAt: Date;
}

export interface Blocking {
  id: string;
  blockerId: string; // User ID of the blocker
  blockedId: string; // User ID of the user being blocked
  createdAt: Date;
}

export interface ProfileCompleteness {
  profileId: string;
  completenessScore: number; // 0-100
  missingFields: string[]; // List of missing required fields
  lastCalculated: Date;
}