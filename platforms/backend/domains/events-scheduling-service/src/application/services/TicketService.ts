import { Ticket, TicketStatus } from '../../domain/models/Ticket';

export interface TicketService {
  getTicket(id: string): Promise<Ticket | null>;
  getTicketsByEvent(eventId: string): Promise<Ticket[]>;
  getTicketsByOwner(ownerId: string): Promise<Ticket[]>;
  getTicketsByStatus(status: TicketStatus): Promise<Ticket[]>;
  getTicketByRef(ticketRef: string): Promise<Ticket | null>;
  createTicket(ticket: Omit<Ticket, 'id' | 'createdAt' | 'updatedAt'>): Promise<Ticket>;
  updateTicket(id: string, ticket: Partial<Ticket>): Promise<Ticket>;
  deleteTicket(id: string): Promise<boolean>;
  payTicket(id: string): Promise<Ticket>;
  refundTicket(id: string): Promise<Ticket>;
  cancelTicket(id: string): Promise<Ticket>;
}