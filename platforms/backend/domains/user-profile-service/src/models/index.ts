// UserProfile model
export interface UserProfile {
  id: string;
  userId: string;
  personaId: string;
  name: string;
  handle: string;
  avatar?: string;
  bio?: string;
  links: string[];
  privacySettings: Record<string, any>;
  isOnline: boolean;
  lastSeen: Date;
  createdAt: Date;
  updatedAt: Date;
}

// PrivacyDashboard model
export interface PrivacyDashboard {
  id: string;
  userId: string;
  personaId: string;
  permissions: Record<string, boolean>;
  lastAccessTimestamps: Record<string, Date>;
  activeDataIngestion: string[];
  createdAt: Date;
  updatedAt: Date;
}

// PrivacySetting model
export interface PrivacySetting {
  id: string;
  userId: string;
  personaId: string;
  settingName: string;
  settingValue: any;
  createdAt: Date;
  updatedAt: Date;
}