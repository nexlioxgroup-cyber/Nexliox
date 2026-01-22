import { Ticket, TicketStatus } from '../models/Ticket';

export interface TicketRepository {
  findById(id: string): Promise<Ticket | null>;
  findByEventId(eventId: string): Promise<Ticket[]>;
  findByOwnerId(ownerId: string): Promise<Ticket[]>;
  findByStatus(status: TicketStatus): Promise<Ticket[]>;
  findByTicketRef(ticketRef: string): Promise<Ticket | null>;
  create(ticket: Omit<Ticket, 'id' | 'createdAt' | 'updatedAt'>): Promise<Ticket>;
  update(id: string, ticket: Partial<Ticket>): Promise<Ticket>;
  delete(id: string): Promise<boolean>;
}