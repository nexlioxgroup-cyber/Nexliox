import { RSVP, RSVPStatus } from '../../domain/models/RSVP';
import { RSVPRepository } from '../../domain/repositories/RSVPRepository';
import { RSVPService } from './RSVPService';
import logger from '../../infrastructure/observability/logger';
import { databaseQueryDuration } from '../../infrastructure/observability/metrics';

/**
 * RSVP Service Implementation
 * 
 * This service provides business logic for managing RSVPs (Répondez s'il vous plaît) in the system.
 * It handles RSVP lifecycle management, status transitions, and data validation.
 * 
 * Key responsibilities:
 * - RSVP creation, retrieval, update, and deletion
 * - RSVP status management (pending, confirmed, cancelled)
 * - Data validation and business rule enforcement
 * - Error handling and logging
 */
export class RSVPServiceImpl implements RSVPService {
  /**
   * Constructor
   * @param rsvpRepository - The repository for RSVP data access
   */
  constructor(private rsvpRepository: RSVPRepository) {}

  /**
   * Retrieves an RSVP by its ID
   * 
   * @param id - The unique identifier of the RSVP
   * @returns The RSVP if found, null otherwise
   * 
   * @example
   * ```typescript
   * const rsvp = await rsvpService.getRSVP('123e4567-e89b-12d3-a456-426614174000');
   * ```
   */
  async getRSVP(id: string): Promise<RSVP | null> {
    const start = Date.now();
    try {
      logger.info('Fetching RSVP by ID', { rsvpId: id });
      const rsvp = await this.rsvpRepository.findById(id);
      logger.info('RSVP fetched successfully', { rsvpId: id, found: !!rsvp });
      return rsvp;
    } finally {
      const duration = (Date.now() - start) / 1000;
      databaseQueryDuration.labels('find', 'rsvps').observe(duration);
    }
  }

  /**
   * Retrieves all RSVPs for a specific event
   * 
   * @param eventId - The unique identifier of the event
   * @returns Array of RSVPs for the event
   * 
   * @example
   * ```typescript
   * const rsvps = await rsvpService.getRSVPsByEvent('123e4567-e89b-12d3-a456-426614174000');
   * ```
   */
  async getRSVPsByEvent(eventId: string): Promise<RSVP[]> {
    const start = Date.now();
    try {
      logger.info('Fetching RSVPs by event ID', { eventId });
      const rsvps = await this.rsvpRepository.findByEventId(eventId);
      logger.info('RSVPs fetched successfully', { eventId, count: rsvps.length });
      return rsvps;
    } finally {
      const duration = (Date.now() - start) / 1000;
      databaseQueryDuration.labels('find', 'rsvps').observe(duration);
    }
  }

  /**
   * Retrieves all RSVPs for a specific user
   * 
   * @param userId - The unique identifier of the user
   * @returns Array of RSVPs for the user
   * 
   * @example
   * ```typescript
   * const rsvps = await rsvpService.getRSVPsByUser('123e4567-e89b-12d3-a456-426614174000');
   * ```
   */
  async getRSVPsByUser(userId: string): Promise<RSVP[]> {
    const start = Date.now();
    try {
      logger.info('Fetching RSVPs by user ID', { userId });
      const rsvps = await this.rsvpRepository.findByUserId(userId);
      logger.info('RSVPs fetched successfully', { userId, count: rsvps.length });
      return rsvps;
    } finally {
      const duration = (Date.now() - start) / 1000;
      databaseQueryDuration.labels('find', 'rsvps').observe(duration);
    }
  }

  /**
   * Retrieves all RSVPs with a specific status
   * 
   * @param status - The status to filter RSVPs by
   * @returns Array of RSVPs with the specified status
   * 
   * @example
   * ```typescript
   * const confirmedRSVPs = await rsvpService.getRSVPsByStatus(RSVPStatus.CONFIRMED);
   * ```
   */
  async getRSVPsByStatus(status: RSVPStatus): Promise<RSVP[]> {
    const start = Date.now();
    try {
      logger.info('Fetching RSVPs by status', { status });
      const rsvps = await this.rsvpRepository.findByStatus(status);
      logger.info('RSVPs fetched successfully', { status, count: rsvps.length });
      return rsvps;
    } finally {
      const duration = (Date.now() - start) / 1000;
      databaseQueryDuration.labels('find', 'rsvps').observe(duration);
    }
  }

  /**
   * Retrieves an RSVP for a specific event and user combination
   * 
   * @param eventId - The unique identifier of the event
   * @param userId - The unique identifier of the user
   * @returns The RSVP if found, null otherwise
   * 
   * @example
   * ```typescript
   * const rsvp = await rsvpService.getRSVPByEventAndUser(
   *   '123e4567-e89b-12d3-a456-426614174000',
   *   '456e7890-e89b-12d3-a456-426614174000'
   * );
   * ```
   */
  async getRSVPByEventAndUser(eventId: string, userId: string): Promise<RSVP | null> {
    const start = Date.now();
    try {
      logger.info('Fetching RSVP by event and user', { eventId, userId });
      const rsvp = await this.rsvpRepository.findByEventAndUser(eventId, userId);
      logger.info('RSVP fetched successfully', { eventId, userId, found: !!rsvp });
      return rsvp;
    } finally {
      const duration = (Date.now() - start) / 1000;
      databaseQueryDuration.labels('find', 'rsvps').observe(duration);
    }
  }

  /**
   * Creates a new RSVP
   * 
   * @param rsvp - The RSVP data (without ID and timestamps)
   * @returns The created RSVP with ID and timestamps
   * 
   * @example
   * ```typescript
   * const newRSVP = await rsvpService.createRSVP({
   *   eventId: '123e4567-e89b-12d3-a456-426614174000',
   *   userId: '456e7890-e89b-12d3-a456-426614174000',
   *   status: RSVPStatus.PENDING,
   *   expiresAt: new Date('2025-12-01T09:00:00Z')
   * });
   * ```
   */
  async createRSVP(rsvp: Omit<RSVP, 'id' | 'createdAt' | 'updatedAt'>): Promise<RSVP> {
    const start = Date.now();
    try {
      logger.info('Creating new RSVP', { eventId: rsvp.eventId, userId: rsvp.userId });
      const createdRSVP = await this.rsvpRepository.create(rsvp);
      logger.info('RSVP created successfully', { rsvpId: createdRSVP.id, eventId: rsvp.eventId, userId: rsvp.userId });
      return createdRSVP;
    } finally {
      const duration = (Date.now() - start) / 1000;
      databaseQueryDuration.labels('create', 'rsvps').observe(duration);
    }
  }

  /**
   * Updates an existing RSVP
   * 
   * @param id - The unique identifier of the RSVP to update
   * @param rsvp - The partial RSVP data to update
   * @returns The updated RSVP
   * 
   * @example
   * ```typescript
   * const updatedRSVP = await rsvpService.updateRSVP('123e4567-e89b-12d3-a456-426614174000', {
   *   status: RSVPStatus.CONFIRMED
   * });
   * ```
   */
  async updateRSVP(id: string, rsvp: Partial<RSVP>): Promise<RSVP> {
    const start = Date.now();
    try {
      logger.info('Updating RSVP', { rsvpId: id });
      const updatedRSVP = await this.rsvpRepository.update(id, rsvp);
      logger.info('RSVP updated successfully', { rsvpId: id });
      return updatedRSVP;
    } finally {
      const duration = (Date.now() - start) / 1000;
      databaseQueryDuration.labels('update', 'rsvps').observe(duration);
    }
  }

  /**
   * Deletes an RSVP
   * 
   * @param id - The unique identifier of the RSVP to delete
   * @returns True if deleted, false if not found
   * 
   * @example
   * ```typescript
   * const result = await rsvpService.deleteRSVP('123e4567-e89b-12d3-a456-426614174000');
   * ```
   */
  async deleteRSVP(id: string): Promise<boolean> {
    const start = Date.now();
    try {
      logger.info('Deleting RSVP', { rsvpId: id });
      const result = await this.rsvpRepository.delete(id);
      logger.info('RSVP deleted successfully', { rsvpId: id, result });
      return result;
    } finally {
      const duration = (Date.now() - start) / 1000;
      databaseQueryDuration.labels('delete', 'rsvps').observe(duration);
    }
  }

  /**
   * Confirms an RSVP, changing its status to confirmed
   * 
   * @param id - The unique identifier of the RSVP to confirm
   * @returns The confirmed RSVP
   * 
   * @example
   * ```typescript
   * const confirmedRSVP = await rsvpService.confirmRSVP('123e4567-e89b-12d3-a456-426614174000');
   * ```
   */
  async confirmRSVP(id: string): Promise<RSVP> {
    const start = Date.now();
    try {
      logger.info('Confirming RSVP', { rsvpId: id });
      const confirmedRSVP = await this.rsvpRepository.update(id, { status: RSVPStatus.CONFIRMED });
      logger.info('RSVP confirmed successfully', { rsvpId: id });
      return confirmedRSVP;
    } finally {
      const duration = (Date.now() - start) / 1000;
      databaseQueryDuration.labels('update', 'rsvps').observe(duration);
    }
  }

  /**
   * Cancels an RSVP, changing its status to cancelled
   * 
   * @param id - The unique identifier of the RSVP to cancel
   * @returns The cancelled RSVP
   * 
   * @example
   * ```typescript
   * const cancelledRSVP = await rsvpService.cancelRSVP('123e4567-e89b-12d3-a456-426614174000');
   * ```
   */
  async cancelRSVP(id: string): Promise<RSVP> {
    const start = Date.now();
    try {
      logger.info('Cancelling RSVP', { rsvpId: id });
      const cancelledRSVP = await this.rsvpRepository.update(id, { status: RSVPStatus.CANCELLED });
      logger.info('RSVP cancelled successfully', { rsvpId: id });
      return cancelledRSVP;
    } finally {
      const duration = (Date.now() - start) / 1000;
      databaseQueryDuration.labels('update', 'rsvps').observe(duration);
    }
  }
}