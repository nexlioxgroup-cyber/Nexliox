/**
 * Event Status Enumeration
 * Represents the different states an event can be in
 */
export enum EventStatus {
  /** Event is in draft state, not yet published */
  DRAFT = 'draft',
  /** Event is published and visible to users */
  PUBLISHED = 'published',
  /** Event has been cancelled */
  CANCELLED = 'cancelled',
  /** Event has been completed */
  COMPLETED = 'completed'
}

/**
 * Event Type Enumeration
 * Represents the different types of events
 */
export enum EventType {
  /** Public event visible to all users */
  PUBLIC = 'public',
  /** Private event visible only to invited users */
  PRIVATE = 'private',
  /** Community event for specific groups */
  COMMUNITY = 'community',
  /** Surprise event for spontaneous activities */
  SURPRISE = 'surprise'
}

/**
 * Event Domain Model
 * Represents an event in the system
 */
export interface Event {
  /** Unique identifier for the event */
  id: string;
  /** Title of the event */
  title: string;
  /** Description of the event */
  description: string;
  /** Whether the event requires payment */
  isPaid: boolean;
  /** Recurrence specification in iCal RRULE format */
  recurrenceSpec?: string;
  /** ID of the user hosting the event */
  hostId: string;
  /** Current status of the event */
  status: EventStatus;
  /** Type of the event */
  eventType: EventType;
  /** Location of the event */
  location?: string;
  /** Latitude coordinate for location-based features */
  latitude?: number;
  /** Longitude coordinate for location-based features */
  longitude?: number;
  /** Start time of the event */
  startTime: Date;
  /** End time of the event */
  endTime: Date;
  /** Creation timestamp */
  createdAt: Date;
  /** Last update timestamp */
  updatedAt: Date;
  /** Deletion timestamp (if soft deleted) */
  deletedAt?: Date;
}