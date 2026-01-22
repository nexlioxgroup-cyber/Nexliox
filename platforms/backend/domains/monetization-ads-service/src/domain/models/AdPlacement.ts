export enum PlacementType {
  BANNER = 'banner',
  SIDEBAR = 'sidebar',
  IN_FEED = 'in_feed',
  VIDEO_PREROLL = 'video_preroll',
  VIDEO_MIDROLL = 'video_midroll',
  VIDEO_POSTROLL = 'video_postroll'
}

export interface AdPlacement {
  id: string;
  name: string;
  type: PlacementType;
  width: number;
  height: number;
  minCpm: number;
  floorPrice: number;
  creatorId?: string; // Optional creator ID for creator-specific placements
  isOptInRequired: boolean; // Whether creator opt-in is required for this placement
  revenueSplit?: number; // Percentage of revenue that goes to the creator (0-100)
  createdAt: Date;
  updatedAt: Date;
}