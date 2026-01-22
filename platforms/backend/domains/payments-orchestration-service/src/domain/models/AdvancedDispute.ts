import { Dispute, DisputeEntity } from './Dispute';

export interface Evidence {
  id: string;
  type: 'document' | 'image' | 'video' | 'email' | 'other';
  url: string;
  description: string;
  uploadedAt: Date;
  uploadedBy: string;
  disputeId: string;
}

export interface DisputeResolutionStep {
  id: string;
  stepType: 'evidence_submission' | 'mediation' | 'review' | 'escalation' | 'final_decision';
  status: 'pending' | 'in_progress' | 'completed' | 'skipped';
  assignedTo?: string;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface DisputeResolutionWorkflow {
  id: string;
  disputeId: string;
  workflowType: 'standard' | 'complex' | 'high_value' | 'international';
  steps: DisputeResolutionStep[];
  currentStepIndex: number;
  status: 'active' | 'paused' | 'completed' | 'cancelled';
  createdAt: Date;
  updatedAt: Date;
}

export interface AdvancedDispute extends Dispute {
  workflowId?: string;
  evidenceIds: string[];
  mediationNotes?: string;
  escalationLevel: number;
  priority: 'low' | 'medium' | 'high' | 'critical';
  estimatedResolutionDate?: Date;
}

export class AdvancedDisputeEntity extends DisputeEntity implements AdvancedDispute {
  workflowId?: string;
  evidenceIds: string[];
  mediationNotes?: string;
  escalationLevel: number;
  priority: 'low' | 'medium' | 'high' | 'critical';
  estimatedResolutionDate?: Date;

  constructor(
    id: string,
    paymentIntentId: string,
    status: 'pending' | 'won' | 'lost' | 'resolved' | 'rejected',
    reason: string,
    resolution: string | undefined,
    evidence: string | undefined,
    createdAt: Date,
    updatedAt: Date,
    workflowId: string | undefined,
    evidenceIds: string[],
    mediationNotes: string | undefined,
    escalationLevel: number,
    priority: 'low' | 'medium' | 'high' | 'critical',
    estimatedResolutionDate: Date | undefined
  ) {
    super(id, paymentIntentId, status, reason, resolution, evidence, createdAt, updatedAt);
    this.workflowId = workflowId;
    this.evidenceIds = evidenceIds;
    this.mediationNotes = mediationNotes;
    this.escalationLevel = escalationLevel;
    this.priority = priority;
    this.estimatedResolutionDate = estimatedResolutionDate;
  }

  static createAdvanced(
    paymentIntentId: string,
    reason: string,
    evidence?: string,
    priority: 'low' | 'medium' | 'high' | 'critical' = 'medium'
  ): AdvancedDisputeEntity {
    const now = new Date();
    return new AdvancedDisputeEntity(
      this.generateId(),
      paymentIntentId,
      'pending',
      reason,
      undefined,
      evidence,
      now,
      now,
      undefined,
      evidence ? [this.generateEvidenceId()] : [],
      undefined,
      0,
      priority,
      this.calculateEstimatedResolutionDate()
    );
  }

  static fromDispute(dispute: Dispute): AdvancedDisputeEntity {
    return new AdvancedDisputeEntity(
      dispute.id,
      dispute.paymentIntentId,
      dispute.status,
      dispute.reason,
      dispute.resolution,
      dispute.evidence,
      dispute.createdAt,
      dispute.updatedAt,
      undefined,
      [],
      undefined,
      0,
      'medium',
      undefined
    );
  }

  addEvidence(evidenceId: string): void {
    this.evidenceIds.push(evidenceId);
    this.updatedAt = new Date();
  }

  escalate(): void {
    this.escalationLevel += 1;
    this.priority = 'high'; // Escalated disputes get high priority
    this.updatedAt = new Date();
  }

  setPriority(priority: 'low' | 'medium' | 'high' | 'critical'): void {
    this.priority = priority;
    this.updatedAt = new Date();
  }

  setEstimatedResolutionDate(date: Date): void {
    this.estimatedResolutionDate = date;
    this.updatedAt = new Date();
  }

  setWorkflowId(workflowId: string): void {
    this.workflowId = workflowId;
    this.updatedAt = new Date();
  }

  addMediationNotes(notes: string): void {
    this.mediationNotes = this.mediationNotes 
      ? `${this.mediationNotes}\n${notes}` 
      : notes;
    this.updatedAt = new Date();
  }

  private static generateEvidenceId(): string {
    return `ev_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private static calculateEstimatedResolutionDate(): Date {
    const estimatedDate = new Date();
    estimatedDate.setDate(estimatedDate.getDate() + 30); // Default 30 days
    return estimatedDate;
  }
}