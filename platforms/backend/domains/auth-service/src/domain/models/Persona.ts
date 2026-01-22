export enum PersonaType {
  PUBLIC = "public",
  CLOSE_CIRCLE = "close_circle",
  ANONYMOUS = "anonymous",
  CUSTOM = "custom",
}

export enum PersonaVisibility {
  PUBLIC = "public",
  FRIENDS_ONLY = "friends_only",
  INVITE_ONLY = "invite_only",
  HIDDEN = "hidden",
}

export interface PersonaPrivacySettings {
  // Profile visibility
  profileVisibility: PersonaVisibility;
  showOnlineStatus: boolean;
  showLastSeen: boolean;
  
  // Content sharing
  allowDirectMessages: boolean;
  allowComments: boolean;
  allowMentions: boolean;
  
  // Location privacy
  shareLocation: boolean;
  showInLocalDiscovery: boolean;
  
  // Media privacy
  allowMediaDownload: boolean;
  enableWatermarking: boolean;
  allowScreenshots: boolean;
  
  // Data collection
  allowBehavioralTracking: boolean;  // For Zero-Algorithm Mode
  allowAIAnalysis: boolean;
  allowPersonalization: boolean;
}

export interface Persona {
  id: string;
  accountId: string;  // Reference to the main account
  name: string;
  handle: string;
  avatar?: string;
  bio?: string;
  type: string; // public, close_circle, anonymous, custom
  visibility: string; // public, friends_only, invite_only, hidden
  surfaces: string[]; // Content surfaces where persona can appear
  privacySettings: PersonaPrivacySettings;
  isActive?: boolean;  // Currently active persona
  feedPreferences?: {
    moodAware: boolean;
    zeroAlgorithmMode: boolean;
    contentFilters: string[];
  };
  allowedSurfaces?: string[]; // Additional surface permissions
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date;
}