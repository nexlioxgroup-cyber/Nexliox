// User settings model
export interface UserSettings {
  id: string;
  userId: string;
  language: string;
  timezone: string;
  dateFormat: string;
  timeFormat: string;
  theme: 'light' | 'dark' | 'auto';
  notificationsEnabled: boolean;
  emailNotifications: boolean;
  pushNotifications: boolean;
  soundEnabled: boolean;
  vibrationEnabled: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// Privacy settings model
export interface PrivacySettings {
  id: string;
  userId: string;
  profileVisibility: 'public' | 'friends' | 'persona_only' | 'private';
  lastSeenVisibility: 'everyone' | 'friends' | 'nobody';
  profilePhotoVisibility: 'everyone' | 'friends' | 'nobody';
  contactInfoVisibility: 'everyone' | 'friends' | 'nobody';
  allowProfileTagging: boolean;
  allowComments: boolean;
  allowMessages: boolean;
  allowFollows: boolean;
  allowDataDownload: boolean;
  allowDataErase: boolean;
  invisibleProfileMode: boolean;
  zeroAlgorithmMode: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// Persona settings model
export interface PersonaSettings {
  id: string;
  userId: string;
  personaId: string;
  name: string;
  visibility: 'public' | 'friends' | 'persona_only' | 'private';
  allowConnections: boolean;
  allowMessages: boolean;
  allowContentSharing: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// Data control settings model
export interface DataControlSettings {
  id: string;
  userId: string;
  dataRetentionDays: number;
  allowPersonalizedAds: boolean;
  allowDataSharing: boolean;
  allowLocationTracking: boolean;
  allowActivityLogging: boolean;
  dataDownloadEnabled: boolean;
  dataEraseEnabled: boolean;
  createdAt: Date;
  updatedAt: Date;
}