export interface GeoRestriction {
  id: string;
  videoId: string;
  allowedRegions: string[]; // ISO 3166-1 alpha-2 country codes
  blockedRegions: string[]; // ISO 3166-1 alpha-2 country codes
  whitelistMode: boolean; // If true, only allowedRegions can access; if false, blockedRegions are denied
  createdAt: Date;
  updatedAt: Date;
}