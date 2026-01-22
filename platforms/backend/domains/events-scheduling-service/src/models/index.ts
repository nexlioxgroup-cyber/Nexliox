// Event model
export interface Event {
  id: string;
  title: string;
  description: string;
  organizerId: string;
  organizerType: 'user' | 'community' | 'business'; // For different types of event organizers
  startTime: Date;
  endTime: Date;
  timezone: string;
  location?: string;
  locationType: 'physical' | 'virtual' | 'hybrid';
  virtualUrl?: string;
  maxAttendees: number;
  currentAttendees: number;
  status: 'draft' | 'published' | 'cancelled' | 'completed';
  privacyLevel: 'public' | 'private' | 'friends_only' | 'community_only';
  isRecurring: boolean;
  recurrenceRule?: string; // For recurring events
  tags: string[];
  coverImage?: string;
  createdAt: Date;
  updatedAt: Date;
  deletedAt?: Date;
}

// Event Attendee model
export interface EventAttendee {
  id: string;
  eventId: string;
  userId: string;
  status: 'invited' | 'accepted' | 'declined' | 'maybe' | 'pending';
  rsvpTime?: Date;
  isHost: boolean;
  isSpeaker?: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// Event Category model
export interface EventCategory {
  id: string;
  name: string;
  description: string;
  icon?: string;
  color: string;
  isDefault: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// Event Invitation model
export interface EventInvitation {
  id: string;
  eventId: string;
  senderId: string;
  recipientId: string;
  status: 'pending' | 'accepted' | 'declined' | 'cancelled';
  sentAt: Date;
  respondedAt?: Date;
  message?: string;
  createdAt: Date;
  updatedAt: Date;
}

// Event Reminder model
export interface EventReminder {
  id: string;
  eventId: string;
  userId: string;
  reminderTime: Date;
  method: 'email' | 'push' | 'sms' | 'in_app';
  sent: boolean;
  sentAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

// Event Feedback model
export interface EventFeedback {
  id: string;
  eventId: string;
  userId: string;
  rating: number; // 1-5 scale
  comment?: string;
  anonymous: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// Event Schedule model
export interface EventSchedule {
  id: string;
  eventId: string;
  schedule: {
    day: string; // 'monday', 'tuesday', etc.
    startTime: string; // 'HH:MM'
    endTime: string; // 'HH:MM'
  }[];
  timezone: string;
  createdAt: Date;
  updatedAt: Date;
}

// Event Resource model (for venue, equipment, etc.)
export interface EventResource {
  id: string;
  eventId: string;
  name: string;
  type: 'venue' | 'equipment' | 'service' | 'personnel';
  description?: string;
  quantity: number;
  isAvailable: boolean;
  createdAt: Date;
  updatedAt: Date;
}