/**
 * Local Story Status Enumeration
 * Represents the different states a local story can be in
 */
export enum LocalStoryStatus {
  /** Story is in draft state, not yet published */
  DRAFT = 'draft',
  /** Story is published and visible to users */
  PUBLISHED = 'published',
  /** Story has been archived */
  ARCHIVED = 'archived'
}

/**
 * Local Story Type Enumeration
 * Represents the different types of local stories
 */
export enum LocalStoryType {
  /** Community story */
  COMMUNITY = 'community',
  /** Trending story */
  TRENDING = 'trending',
  /** News story */
  NEWS = 'news',
  /** Event-related story */
  EVENT_RELATED = 'event_related'
}

/**
 * Local Story Domain Model
 * Represents a local story or trend in the system
 */
export interface LocalStory {
  /** Unique identifier for the story */
  id: string;
  /** Title of the story */
  title: string;
  /** Content/description of the story */
  content: string;
  /** Type of the story */
  storyType: LocalStoryType;
  /** Current status of the story */
  status: LocalStoryStatus;
  /** Latitude coordinate for location-based stories */
  latitude?: number;
  /** Longitude coordinate for location-based stories */
  longitude?: number;
  /** Radius in kilometers for location targeting */
  locationRadiusKm?: number;
  /** Tags associated with the story */
  tags: string[];
  /** Author of the story */
  authorId: string;
  /** ID of the associated event (if any) */
  eventId?: string;
  /** Creation timestamp */
  createdAt: Date;
  /** Last update timestamp */
  updatedAt: Date;
  /** Deletion timestamp (if soft deleted) */
  deletedAt?: Date;
}