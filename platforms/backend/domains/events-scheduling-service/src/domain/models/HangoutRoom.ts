/**
 * Hangout Room Status Enumeration
 * Represents the different states a hangout room can be in
 */
export enum HangoutRoomStatus {
  /** Room is in draft state, not yet active */
  DRAFT = 'draft',
  /** Room is active and available for joining */
  ACTIVE = 'active',
  /** Room has been scheduled for a future time */
  SCHEDULED = 'scheduled',
  /** Room has been closed */
  CLOSED = 'closed'
}

/**
 * Hangout Room Type Enumeration
 * Represents the different types of hangout rooms
 */
export enum HangoutRoomType {
  /** Community-based hangout room */
  COMMUNITY = 'community',
  /** Neighborhood-based hangout room */
  NEIGHBORHOOD = 'neighborhood',
  /** Interest-based hangout room */
  INTEREST = 'interest',
  /** Event-based hangout room */
  EVENT_BASED = 'event_based'
}

/**
 * Hangout Room Domain Model
 * Represents a neighborhood-based hangout room in the system
 */
export interface HangoutRoom {
  /** Unique identifier for the hangout room */
  id: string;
  /** Name of the hangout room */
  name: string;
  /** Description of the hangout room */
  description: string;
  /** Type of the hangout room */
  roomType: HangoutRoomType;
  /** Current status of the hangout room */
  status: HangoutRoomStatus;
  /** Latitude coordinate for neighborhood-based rooms */
  latitude?: number;
  /** Longitude coordinate for neighborhood-based rooms */
  longitude?: number;
  /** Radius in kilometers for neighborhood targeting */
  neighborhoodRadiusKm?: number;
  /** Maximum number of participants allowed */
  maxParticipants: number;
  /** Current number of participants */
  currentParticipants: number;
  /** Host of the hangout room */
  hostId: string;
  /** ID of the associated event (if any) */
  eventId?: string;
  /** Tags associated with the hangout room */
  tags: string[];
  /** Scheduled start time for the hangout */
  scheduledStartTime?: Date;
  /** Scheduled end time for the hangout */
  scheduledEndTime?: Date;
  /** Creation timestamp */
  createdAt: Date;
  /** Last update timestamp */
  updatedAt: Date;
  /** Deletion timestamp (if soft deleted) */
  deletedAt?: Date;
}