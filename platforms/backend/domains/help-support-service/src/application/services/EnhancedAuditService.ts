import { AuditService } from './AuditService';
import { SupportAudit, AuditAction } from '../../domain/models/SupportAudit';
import { SupportAuditRepository } from '../../domain/repositories/SupportAuditRepository';

export class EnhancedAuditService implements AuditService {
  constructor(private supportAuditRepository: SupportAuditRepository) {}

  // Audit logging with enhanced user context
  async logAction(
    ticketId: string, 
    action: AuditAction, 
    actorId: string, 
    details: any,
    userContext?: {
      userAgent?: string;
      ipAddress?: string;
      sessionId?: string;
      organizationId?: string;
    }
  ): Promise<SupportAudit> {
    // Enhance details with user context
    const enhancedDetails = {
      ...details,
      ...(userContext && { userContext })
    };
    
    return await this.supportAuditRepository.create({
      ticketId,
      action,
      actorId,
      details: enhancedDetails
    });
  }

  async getAuditLogsByTicketId(ticketId: string): Promise<SupportAudit[]> {
    return await this.supportAuditRepository.findByTicketId(ticketId);
  }

  async getAuditLogsByActorId(actorId: string): Promise<SupportAudit[]> {
    return await this.supportAuditRepository.findByActorId(actorId);
  }

  async getAuditLogsByAction(action: AuditAction): Promise<SupportAudit[]> {
    return await this.supportAuditRepository.findByAction(action);
  }

  async getAuditLogsByDateRange(from: Date, to: Date): Promise<SupportAudit[]> {
    return await this.supportAuditRepository.findByDateRange(from, to);
  }

  // Compliance
  async exportAuditLogs(userId: string): Promise<string> {
    // Get all audit logs for the user
    const auditLogs = await this.supportAuditRepository.findByActorId(userId);
    // Convert to JSON format for export
    return JSON.stringify(auditLogs, null, 2);
  }

  async deleteAuditLogs(ticketId: string): Promise<void> {
    // In a real implementation, we might not actually delete audit logs
    // for compliance reasons, but instead mark them as deleted or archive them
    // For this implementation, we'll just note that this is a compliance-sensitive operation
    console.warn(`Audit logs for ticket ${ticketId} requested for deletion. In a production system, these would be archived rather than deleted for compliance.`);
  }
}