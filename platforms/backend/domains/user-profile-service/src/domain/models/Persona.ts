import { Profile, ProfileVisibility } from './Profile';

export enum PersonaType {
  PUBLIC = 'public',
  CLOSE_CIRCLE = 'close_circle',
  ANONYMOUS = 'anonymous',
  DEFAULT = 'default'
}

export interface Persona {
  id: string;
  userId: string;
  name: string;
  handle: string;
  type: PersonaType;
  isDefault: boolean;
  isActive: boolean;
  privacySettings: PersonaPrivacySettings;
  feedSettings: PersonaFeedSettings;
  createdAt: Date;
  updatedAt: Date;
}

export interface PersonaPrivacySettings {
  searchVisibility: boolean;
  profileVisibility: ProfileVisibility;
  contactVisibility: ProfileVisibility;
  contentVisibility: ProfileVisibility;
  dataCollection: {
    location: boolean;
    deviceInfo: boolean;
    browsingHistory: boolean;
    interactionData: boolean;
  };
  permissions: Record<string, boolean>;
}

export interface PersonaFeedSettings {
  contentTypes: string[];
  filters: Record<string, any>;
  sorting: 'chronological' | 'relevance' | 'popularity';
  visibility: 'public' | 'followers_only' | 'close_circle' | 'private';
}

export interface PersonaContentIsolation {
  id: string;
  personaId: string;
  contentId: string;
  contentType: string;
  serviceName: string;
  createdAt: Date;
}

export interface PersonaInvisibleMode {
  id: string;
  personaId: string;
  isEnabled: boolean;
  enabledAt?: Date;
  disabledAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface PersonaPermission {
  id: string;
  personaId: string;
  permissionName: string;
  isGranted: boolean;
  grantedAt?: Date;
  revokedAt?: Date;
  lastAccessedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface PersonaPermissionEnforcementLog {
  id: string;
  personaId: string;
  permissionName: string;
  actionTaken: string;
  reason?: string;
  createdAt: Date;
}

export interface PersonaFeed {
  id: string;
  personaId: string;
  contentId: string;
  contentType: string;
  createdAt: Date;
}

export interface PersonaDashboard {
  id: string;
  userId: string;
  personaId: string;
  permissions: Record<string, boolean>;
  lastAccessTimestamps: Record<string, Date>;
  activeDataIngestion: string[];
  createdAt: Date;
  updatedAt: Date;
}

export interface PersonaSwitchRequest {
  userId: string;
  fromPersonaId?: string;
  toPersonaId: string;
  timestamp: Date;
  source: string; // e.g., 'api', 'mobile', 'web'
}

export interface PersonaSwitchLog {
  id: string;
  userId: string;
  fromPersonaId?: string;
  toPersonaId: string;
  timestamp: Date;
  source: string;
}