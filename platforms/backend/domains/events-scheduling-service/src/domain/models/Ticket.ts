export enum TicketStatus {
  PENDING = 'pending',
  PAID = 'paid',
  REFUNDED = 'refunded',
  CANCELLED = 'cancelled'
}

export interface Ticket {
  id: string;
  eventId: string;
  ticketRef: string;
  status: TicketStatus;
  ownerId: string;
  price: number;
  currency: string;
  createdAt: Date;
  updatedAt: Date;
}