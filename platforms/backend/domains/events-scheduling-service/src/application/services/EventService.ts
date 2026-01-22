import { Event, EventStatus, EventType } from '../../domain/models/Event';

export interface EventService {
  getEvent(id: string): Promise<Event | null>;
  getEventsByHost(hostId: string): Promise<Event[]>;
  getEventsByStatus(status: EventStatus): Promise<Event[]>;
  getEventsByType(eventType: EventType): Promise<Event[]>;
  getEventsByTimeRange(startTime: Date, endTime: Date): Promise<Event[]>;
  getEventsByLocation(latitude: number, longitude: number, radiusInKm: number): Promise<Event[]>;
  createEvent(event: Omit<Event, 'id' | 'createdAt' | 'updatedAt'>): Promise<Event>;
  createSurpriseEvent(event: Omit<Event, 'id' | 'createdAt' | 'updatedAt'>): Promise<Event>;
  updateEvent(id: string, event: Partial<Event>): Promise<Event>;
  deleteEvent(id: string): Promise<boolean>;
  publishEvent(id: string): Promise<Event>;
  cancelEvent(id: string): Promise<Event>;
  completeEvent(id: string): Promise<Event>;
}