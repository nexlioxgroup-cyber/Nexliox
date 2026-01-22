import { Pool } from 'pg';
import { AdvancedDisputeRepository } from '../../domain/repositories/AdvancedDisputeRepository';
import { AdvancedDispute, Evidence, DisputeResolutionWorkflow } from '../../domain/models/AdvancedDispute';
import { Dispute } from '../../domain/models/Dispute';
import { DisputeRepositoryImpl } from './DisputeRepositoryImpl';

export class AdvancedDisputeRepositoryImpl extends DisputeRepositoryImpl implements AdvancedDisputeRepository {
  constructor() {
    super();
  }

  async saveEvidence(evidence: Evidence): Promise<void> {
    const query = `
      INSERT INTO dispute_evidence (id, type, url, description, uploaded_at, uploaded_by, dispute_id)
      VALUES ($1, $2, $3, $4, $5, $6, $7)
      ON CONFLICT (id) DO UPDATE SET
        type = EXCLUDED.type,
        url = EXCLUDED.url,
        description = EXCLUDED.description,
        uploaded_at = EXCLUDED.uploaded_at,
        uploaded_by = EXCLUDED.uploaded_by
    `;
    
    const values = [
      evidence.id,
      evidence.type,
      evidence.url,
      evidence.description,
      evidence.uploadedAt,
      evidence.uploadedBy,
      evidence.disputeId // This would need to be passed or derived
    ];
    
    await this.pool.query(query, values);
  }

  async findEvidenceById(id: string): Promise<Evidence | null> {
    const query = `
      SELECT id, type, url, description, uploaded_at, uploaded_by, dispute_id
      FROM dispute_evidence
      WHERE id = $1
    `;
    
    const result = await this.pool.query(query, [id]);
    if (result.rows.length === 0) {
      return null;
    }
    
    const row = result.rows[0];
    return {
      id: row.id,
      type: row.type,
      url: row.url,
      description: row.description,
      uploadedAt: row.uploaded_at,
      uploadedBy: row.uploaded_by,
      disputeId: row.dispute_id
    };
  }

  async findEvidenceByDisputeId(disputeId: string): Promise<Evidence[]> {
    const query = `
      SELECT id, type, url, description, uploaded_at, uploaded_by, dispute_id
      FROM dispute_evidence
      WHERE dispute_id = $1
      ORDER BY uploaded_at ASC
    `;
    
    const result = await this.pool.query(query, [disputeId]);
    return result.rows.map(row => ({
      id: row.id,
      type: row.type,
      url: row.url,
      description: row.description,
      uploadedAt: row.uploaded_at,
      uploadedBy: row.uploaded_by,
      disputeId: row.dispute_id
    }));
  }

  async saveWorkflow(workflow: DisputeResolutionWorkflow): Promise<void> {
    // In a real implementation, we would serialize the steps and save the workflow
    // For now, we'll just log that this would happen
    console.log(`Saving workflow ${workflow.id} for dispute ${workflow.disputeId}`);
  }

  async findWorkflowById(id: string): Promise<DisputeResolutionWorkflow | null> {
    // In a real implementation, we would fetch the workflow from the database
    // For now, we'll return null
    return null;
  }

  async findWorkflowByDisputeId(disputeId: string): Promise<DisputeResolutionWorkflow | null> {
    // In a real implementation, we would fetch the workflow from the database
    // For now, we'll return null
    return null;
  }

  async findByPriority(priority: 'low' | 'medium' | 'high' | 'critical'): Promise<AdvancedDispute[]> {
    const query = `
      SELECT id, payment_intent_id, status, reason, resolution, evidence, created_at, updated_at,
             workflow_id, evidence_ids, mediation_notes, escalation_level, priority, estimated_resolution_date
      FROM disputes
      WHERE priority = $1
      ORDER BY created_at DESC
    `;
    
    const result = await this.pool.query(query, [priority]);
    return result.rows.map(row => this.mapRowToAdvancedDispute(row));
  }

  async findByEscalationLevel(level: number): Promise<AdvancedDispute[]> {
    const query = `
      SELECT id, payment_intent_id, status, reason, resolution, evidence, created_at, updated_at,
             workflow_id, evidence_ids, mediation_notes, escalation_level, priority, estimated_resolution_date
      FROM disputes
      WHERE escalation_level = $1
      ORDER BY created_at DESC
    `;
    
    const result = await this.pool.query(query, [level]);
    return result.rows.map(row => this.mapRowToAdvancedDispute(row));
  }

  async findByEstimatedResolutionDate(from: Date, to: Date): Promise<AdvancedDispute[]> {
    const query = `
      SELECT id, payment_intent_id, status, reason, resolution, evidence, created_at, updated_at,
             workflow_id, evidence_ids, mediation_notes, escalation_level, priority, estimated_resolution_date
      FROM disputes
      WHERE estimated_resolution_date >= $1 AND estimated_resolution_date <= $2
      ORDER BY estimated_resolution_date ASC
    `;
    
    const result = await this.pool.query(query, [from, to]);
    return result.rows.map(row => this.mapRowToAdvancedDispute(row));
  }

  async findPendingWithEstimatedResolutionDateBefore(date: Date): Promise<AdvancedDispute[]> {
    const query = `
      SELECT id, payment_intent_id, status, reason, resolution, evidence, created_at, updated_at,
             workflow_id, evidence_ids, mediation_notes, escalation_level, priority, estimated_resolution_date
      FROM disputes
      WHERE status = 'pending' AND estimated_resolution_date < $1
      ORDER BY estimated_resolution_date ASC
    `;
    
    const result = await this.pool.query(query, [date]);
    return result.rows.map(row => this.mapRowToAdvancedDispute(row));
  }

  async countByPriority(priority: 'low' | 'medium' | 'high' | 'critical'): Promise<number> {
    const query = `
      SELECT COUNT(*) as count
      FROM disputes
      WHERE priority = $1
    `;
    
    const result = await this.pool.query(query, [priority]);
    return parseInt(result.rows[0].count, 10);
  }

  async countByEscalationLevel(level: number): Promise<number> {
    const query = `
      SELECT COUNT(*) as count
      FROM disputes
      WHERE escalation_level = $1
    `;
    
    const result = await this.pool.query(query, [level]);
    return parseInt(result.rows[0].count, 10);
  }

  async countByStatus(status: string): Promise<number> {
    const query = `
      SELECT COUNT(*) as count
      FROM disputes
      WHERE status = $1
    `;
    
    const result = await this.pool.query(query, [status]);
    return parseInt(result.rows[0].count, 10);
  }

  async getAverageResolutionTime(): Promise<number> {
    const query = `
      SELECT AVG(EXTRACT(EPOCH FROM (updated_at - created_at)) / 86400) as avg_days
      FROM disputes
      WHERE status IN ('resolved', 'won', 'lost', 'rejected')
    `;
    
    const result = await this.pool.query(query);
    return parseFloat(result.rows[0].avg_days) || 0;
  }

  private mapRowToAdvancedDispute(row: any): AdvancedDispute {
    return {
      id: row.id,
      paymentIntentId: row.payment_intent_id,
      status: row.status,
      reason: row.reason,
      resolution: row.resolution,
      evidence: row.evidence,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
      workflowId: row.workflow_id,
      evidenceIds: row.evidence_ids || [],
      mediationNotes: row.mediation_notes,
      escalationLevel: row.escalation_level,
      priority: row.priority,
      estimatedResolutionDate: row.estimated_resolution_date
    };
  }
}