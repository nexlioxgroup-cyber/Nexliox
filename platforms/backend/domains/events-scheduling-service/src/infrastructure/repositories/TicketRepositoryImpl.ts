import { Pool, QueryResult } from 'pg';
import { Ticket, TicketStatus } from '../../domain/models/Ticket';
import { TicketRepository } from '../../domain/repositories/TicketRepository';

export class TicketRepositoryImpl implements TicketRepository {
  constructor(private db: Pool) {}

  async findById(id: string): Promise<Ticket | null> {
    const query = `
      SELECT id, event_id, ticket_ref, status, owner_id, price, currency, created_at, updated_at
      FROM tickets 
      WHERE id = $1
    `;
    const result: QueryResult = await this.db.query(query, [id]);
    return result.rows.length > 0 ? this.mapRowToTicket(result.rows[0]) : null;
  }

  async findByEventId(eventId: string): Promise<Ticket[]> {
    const query = `
      SELECT id, event_id, ticket_ref, status, owner_id, price, currency, created_at, updated_at
      FROM tickets 
      WHERE event_id = $1
      ORDER BY created_at ASC
    `;
    const result: QueryResult = await this.db.query(query, [eventId]);
    return result.rows.map((row: any) => this.mapRowToTicket(row));
  }

  async findByOwnerId(ownerId: string): Promise<Ticket[]> {
    const query = `
      SELECT id, event_id, ticket_ref, status, owner_id, price, currency, created_at, updated_at
      FROM tickets 
      WHERE owner_id = $1
      ORDER BY created_at ASC
    `;
    const result: QueryResult = await this.db.query(query, [ownerId]);
    return result.rows.map((row: any) => this.mapRowToTicket(row));
  }

  async findByStatus(status: TicketStatus): Promise<Ticket[]> {
    const query = `
      SELECT id, event_id, ticket_ref, status, owner_id, price, currency, created_at, updated_at
      FROM tickets 
      WHERE status = $1
      ORDER BY created_at ASC
    `;
    const result: QueryResult = await this.db.query(query, [status]);
    return result.rows.map((row: any) => this.mapRowToTicket(row));
  }

  async findByTicketRef(ticketRef: string): Promise<Ticket | null> {
    const query = `
      SELECT id, event_id, ticket_ref, status, owner_id, price, currency, created_at, updated_at
      FROM tickets 
      WHERE ticket_ref = $1
    `;
    const result: QueryResult = await this.db.query(query, [ticketRef]);
    return result.rows.length > 0 ? this.mapRowToTicket(result.rows[0]) : null;
  }

  async create(ticket: Omit<Ticket, 'id' | 'createdAt' | 'updatedAt'>): Promise<Ticket> {
    const query = `
      INSERT INTO tickets (event_id, ticket_ref, status, owner_id, price, currency)
      VALUES ($1, $2, $3, $4, $5, $6)
      RETURNING id, event_id, ticket_ref, status, owner_id, price, currency, created_at, updated_at
    `;
    const values = [
      ticket.eventId,
      ticket.ticketRef,
      ticket.status,
      ticket.ownerId,
      ticket.price,
      ticket.currency
    ];
    
    const result: QueryResult = await this.db.query(query, values);
    return this.mapRowToTicket(result.rows[0]);
  }

  async update(id: string, ticket: Partial<Ticket>): Promise<Ticket> {
    const fields: string[] = [];
    const values: any[] = [];
    let index = 1;

    if (ticket.eventId !== undefined) {
      fields.push(`event_id = $${index++}`);
      values.push(ticket.eventId);
    }
    if (ticket.ticketRef !== undefined) {
      fields.push(`ticket_ref = $${index++}`);
      values.push(ticket.ticketRef);
    }
    if (ticket.status !== undefined) {
      fields.push(`status = $${index++}`);
      values.push(ticket.status);
    }
    if (ticket.ownerId !== undefined) {
      fields.push(`owner_id = $${index++}`);
      values.push(ticket.ownerId);
    }
    if (ticket.price !== undefined) {
      fields.push(`price = $${index++}`);
      values.push(ticket.price);
    }
    if (ticket.currency !== undefined) {
      fields.push(`currency = $${index++}`);
      values.push(ticket.currency);
    }

    if (fields.length === 0) {
      throw new Error('No fields to update');
    }

    values.push(id);
    const query = `
      UPDATE tickets 
      SET ${fields.join(', ')}, updated_at = CURRENT_TIMESTAMP
      WHERE id = $${index}
      RETURNING id, event_id, ticket_ref, status, owner_id, price, currency, created_at, updated_at
    `;

    const result: QueryResult = await this.db.query(query, values);
    if (result.rows.length === 0) {
      throw new Error('Ticket not found');
    }
    return this.mapRowToTicket(result.rows[0]);
  }

  async delete(id: string): Promise<boolean> {
    const query = 'DELETE FROM tickets WHERE id = $1';
    const result: QueryResult = await this.db.query(query, [id]);
    return result.rowCount! > 0;
  }

  private mapRowToTicket(row: any): Ticket {
    return {
      id: row.id,
      eventId: row.event_id,
      ticketRef: row.ticket_ref,
      status: row.status as TicketStatus,
      ownerId: row.owner_id,
      price: row.price,
      currency: row.currency,
      createdAt: row.created_at,
      updatedAt: row.updated_at
    };
  }
}