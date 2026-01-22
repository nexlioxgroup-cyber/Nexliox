export interface Video {
  id: string;
  userId: string;
  title: string;
  description: string;
  duration: number;
  storageRefs: {
    original: string;
    transcoded: Record<string, string>;
    thumbnail: string;
  };
  captionsRef: string;
  viewCounts: {
    total: number;
    credited: number;
  };
  drm?: {
    enabled: boolean;
    provider?: 'widevine' | 'playready' | 'fairplay' | 'multi';
    licenseUrl?: string;
    keyId?: string;
  };
  // Geo-restriction information
  geoRestrictions?: {
    allowedRegions?: string[]; // ISO 3166-1 alpha-2 country codes
    blockedRegions?: string[]; // ISO 3166-1 alpha-2 country codes
    whitelistMode?: boolean; // If true, only allowedRegions can access; if false, blockedRegions are denied
  };
  // Content expiry information
  expiry?: {
    expiresAt?: Date; // When the video should expire and be deleted
    autoDelete?: boolean; // Whether to auto-delete after expiry
  };
  // View-once mode
  viewOnce?: {
    enabled: boolean; // Whether view-once mode is enabled
    viewed?: boolean; // Whether the video has been viewed
    allowedViewers?: string[]; // Specific users allowed to view
  };
  // Download permissions
  downloadPermissions?: {
    allowDownloads: boolean; // Whether downloads are allowed
    watermarkText?: string; // Watermark text to apply
    watermarkEnabled?: boolean; // Whether watermarking is enabled
    allowedDownloaders?: string[]; // Specific users allowed to download
  };
  status: 'processing' | 'published' | 'blocked' | 'deleted' | 'expired';
  visibility: 'public' | 'followers_only' | 'private';
  createdAt: Date;
  updatedAt: Date;
}