import { Dispute, DisputeEntity } from '../../domain/models/Dispute';
import { DisputeRepository } from '../../domain/repositories/DisputeRepository';
import { PaymentIntentRepository } from '../../domain/repositories/PaymentIntentRepository';
import { LedgerService } from './LedgerService';
import { NotificationService } from './NotificationService';
import { AuditLogEntity } from '../../domain/models/AuditLog';
import { AuditLogRepository } from '../../domain/repositories/AuditLogRepository';

export interface Evidence {
  id: string;
  type: 'document' | 'image' | 'video' | 'email' | 'other';
  url: string;
  description: string;
  uploadedAt: Date;
  uploadedBy: string;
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

export interface AdvancedDisputeService {
  createAdvancedDispute(paymentIntentId: string, reason: string, evidence?: string): Promise<AdvancedDispute>;
  submitEvidence(disputeId: string, evidence: Evidence): Promise<AdvancedDispute>;
  startResolutionWorkflow(disputeId: string, workflowType: string): Promise<DisputeResolutionWorkflow>;
  advanceWorkflowStep(workflowId: string, notes?: string): Promise<DisputeResolutionWorkflow>;
  escalateDispute(disputeId: string, reason: string): Promise<AdvancedDispute>;
  requestMediation(disputeId: string, mediatorId: string): Promise<AdvancedDispute>;
  resolveDisputeWithWorkflow(disputeId: string, resolution: string): Promise<AdvancedDispute>;
  getDisputeWorkflow(disputeId: string): Promise<DisputeResolutionWorkflow | null>;
  getDisputeEvidence(disputeId: string): Promise<Evidence[]>;
  updateDisputePriority(disputeId: string, priority: 'low' | 'medium' | 'high' | 'critical'): Promise<AdvancedDispute>;
  getDisputesByPriority(priority: 'low' | 'medium' | 'high' | 'critical'): Promise<AdvancedDispute[]>;
  getDisputesByEscalationLevel(level: number): Promise<AdvancedDispute[]>;
  getDisputesByEstimatedResolutionDate(from: Date, to: Date): Promise<AdvancedDispute[]>;
  cancelDispute(disputeId: string, reason: string): Promise<AdvancedDispute>;
}

export class AdvancedDisputeServiceImpl implements AdvancedDisputeService {
  private readonly disputeRepository: DisputeRepository;
  private readonly paymentIntentRepository: PaymentIntentRepository;
  private readonly ledgerService: LedgerService;
  private readonly notificationService: NotificationService;
  private readonly auditLogRepository: AuditLogRepository;

  constructor(
    disputeRepository: DisputeRepository,
    paymentIntentRepository: PaymentIntentRepository,
    ledgerService: LedgerService,
    notificationService: NotificationService,
    auditLogRepository: AuditLogRepository
  ) {
    this.disputeRepository = disputeRepository;
    this.paymentIntentRepository = paymentIntentRepository;
    this.ledgerService = ledgerService;
    this.notificationService = notificationService;
    this.auditLogRepository = auditLogRepository;
  }

  async createAdvancedDispute(paymentIntentId: string, reason: string, evidence?: string): Promise<AdvancedDispute> {
    // Verify payment intent exists
    const paymentIntent = await this.paymentIntentRepository.findById(paymentIntentId);
    if (!paymentIntent) {
      throw new Error(`Payment intent with ID ${paymentIntentId} not found`);
    }

    // Create base dispute
    const baseDispute = DisputeEntity.create(paymentIntentId, reason, evidence);
    
    // Convert to advanced dispute
    const advancedDispute: AdvancedDispute = {
      ...baseDispute,
      evidenceIds: evidence ? [this.generateEvidenceId()] : [],
      escalationLevel: 0,
      priority: this.calculatePriority(paymentIntent.amount),
      estimatedResolutionDate: this.calculateEstimatedResolutionDate()
    };
    
    // Save dispute
    await this.disputeRepository.save(advancedDispute);
    
    // Log audit
    const auditLog = AuditLogEntity.create(
      'dispute_created',
      'dispute',
      paymentIntent.payerId,
      advancedDispute.id,
      { paymentIntentId, reason, priority: advancedDispute.priority }
    );
    await this.auditLogRepository.save(auditLog);
    
    // Send notification
    await this.notificationService.sendDisputeCreated(advancedDispute);
    
    return advancedDispute;
  }

  async submitEvidence(disputeId: string, evidence: Evidence): Promise<AdvancedDispute> {
    const dispute = await this.disputeRepository.findById(disputeId) as AdvancedDispute;
    if (!dispute) {
      throw new Error(`Dispute with ID ${disputeId} not found`);
    }

    // Add evidence to dispute
    dispute.evidenceIds.push(evidence.id);
    dispute.updatedAt = new Date();
    
    // Save updated dispute
    await this.disputeRepository.save(dispute);
    
    // Log audit
    const auditLog = AuditLogEntity.create(
      'evidence_submitted',
      'dispute',
      undefined,
      dispute.id,
      { evidenceId: evidence.id, evidenceType: evidence.type }
    );
    await this.auditLogRepository.save(auditLog);
    
    // Send notification to relevant parties
    await this.notificationService.sendDisputeCreated(dispute);
    
    return dispute;
  }

  async startResolutionWorkflow(disputeId: string, workflowType: string): Promise<DisputeResolutionWorkflow> {
    const dispute = await this.disputeRepository.findById(disputeId) as AdvancedDispute;
    if (!dispute) {
      throw new Error(`Dispute with ID ${disputeId} not found`);
    }

    // Define workflow steps based on type
    let steps: DisputeResolutionStep[] = [];
    switch (workflowType) {
      case 'standard':
        steps = [
          this.createResolutionStep('evidence_submission'),
          this.createResolutionStep('review'),
          this.createResolutionStep('final_decision')
        ];
        break;
      case 'complex':
        steps = [
          this.createResolutionStep('evidence_submission'),
          this.createResolutionStep('mediation'),
          this.createResolutionStep('review'),
          this.createResolutionStep('final_decision')
        ];
        break;
      case 'high_value':
        steps = [
          this.createResolutionStep('evidence_submission'),
          this.createResolutionStep('mediation'),
          this.createResolutionStep('review'),
          this.createResolutionStep('escalation'),
          this.createResolutionStep('final_decision')
        ];
        break;
      default:
        steps = [
          this.createResolutionStep('evidence_submission'),
          this.createResolutionStep('review'),
          this.createResolutionStep('final_decision')
        ];
    }

    // Create workflow
    const workflow: DisputeResolutionWorkflow = {
      id: this.generateWorkflowId(),
      disputeId,
      workflowType: workflowType as any,
      steps,
      currentStepIndex: 0,
      status: 'active',
      createdAt: new Date(),
      updatedAt: new Date()
    };

    // Associate workflow with dispute
    dispute.workflowId = workflow.id;
    dispute.updatedAt = new Date();
    await this.disputeRepository.save(dispute);
    
    // Log audit
    const auditLog = AuditLogEntity.create(
      'workflow_started',
      'dispute',
      undefined,
      dispute.id,
      { workflowId: workflow.id, workflowType }
    );
    await this.auditLogRepository.save(auditLog);
    
    // Send notification
    await this.notificationService.sendDisputeCreated(dispute);
    
    return workflow;
  }

  async advanceWorkflowStep(workflowId: string, notes?: string): Promise<DisputeResolutionWorkflow> {
    // Use the repository to fetch and update the workflow
    const advancedDisputeRepository = this.disputeRepository as any as { 
      findWorkflowById: (id: string) => Promise<DisputeResolutionWorkflow | null>,
      saveWorkflow: (workflow: DisputeResolutionWorkflow) => Promise<void>
    };
    
    const workflow = await advancedDisputeRepository.findWorkflowById(workflowId);
    if (!workflow) {
      throw new Error(`Workflow with ID ${workflowId} not found`);
    }
    
    // Advance to the next step if possible
    if (workflow.currentStepIndex < workflow.steps.length - 1) {
      // Complete the current step
      workflow.steps[workflow.currentStepIndex].status = 'completed';
      workflow.steps[workflow.currentStepIndex].updatedAt = new Date();
      
      // Move to the next step
      workflow.currentStepIndex++;
      workflow.steps[workflow.currentStepIndex].status = 'in_progress';
      workflow.steps[workflow.currentStepIndex].updatedAt = new Date();
      
      // Add notes if provided
      if (notes) {
        workflow.steps[workflow.currentStepIndex].notes = notes;
      }
      
      // Update workflow timestamps
      workflow.updatedAt = new Date();
      
      // Save the updated workflow
      await advancedDisputeRepository.saveWorkflow(workflow);
    }
    
    return workflow;
  }

  async escalateDispute(disputeId: string, reason: string): Promise<AdvancedDispute> {
    const dispute = await this.disputeRepository.findById(disputeId) as AdvancedDispute;
    if (!dispute) {
      throw new Error(`Dispute with ID ${disputeId} not found`);
    }

    // Increase escalation level
    dispute.escalationLevel += 1;
    dispute.priority = 'high'; // Escalated disputes get high priority
    dispute.updatedAt = new Date();
    
    // Add escalation reason to notes
    dispute.mediationNotes = dispute.mediationNotes 
      ? `${dispute.mediationNotes}\nEscalated: ${reason}` 
      : `Escalated: ${reason}`;
    
    // Save updated dispute
    await this.disputeRepository.save(dispute);
    
    // Log audit
    const auditLog = AuditLogEntity.create(
      'dispute_escalated',
      'dispute',
      undefined,
      dispute.id,
      { escalationLevel: dispute.escalationLevel, reason }
    );
    await this.auditLogRepository.save(auditLog);
    
    // Send notification to escalation team
    await this.notificationService.sendDisputeCreated(dispute);
    
    return dispute;
  }

  async requestMediation(disputeId: string, mediatorId: string): Promise<AdvancedDispute> {
    const dispute = await this.disputeRepository.findById(disputeId) as AdvancedDispute;
    if (!dispute) {
      throw new Error(`Dispute with ID ${disputeId} not found`);
    }

    // Update dispute for mediation
    dispute.mediationNotes = dispute.mediationNotes 
      ? `${dispute.mediationNotes}\nMediation requested with ${mediatorId}` 
      : `Mediation requested with ${mediatorId}`;
    dispute.updatedAt = new Date();
    
    // Save updated dispute
    await this.disputeRepository.save(dispute);
    
    // Log audit
    const auditLog = AuditLogEntity.create(
      'mediation_requested',
      'dispute',
      mediatorId,
      dispute.id,
      { mediatorId }
    );
    await this.auditLogRepository.save(auditLog);
    
    // Send notification to mediator
    await this.notificationService.sendDisputeCreated(dispute);
    
    return dispute;
  }

  async resolveDisputeWithWorkflow(disputeId: string, resolution: string): Promise<AdvancedDispute> {
    const dispute = await this.disputeRepository.findById(disputeId) as AdvancedDispute;
    if (!dispute) {
      throw new Error(`Dispute with ID ${disputeId} not found`);
    }

    // Resolve dispute
    const disputeEntity = new DisputeEntity(
      dispute.id,
      dispute.paymentIntentId,
      dispute.status,
      dispute.reason,
      dispute.resolution,
      dispute.evidence,
      dispute.createdAt,
      dispute.updatedAt
    );
    
    disputeEntity.resolve(resolution);
    
    // Update advanced properties
    const resolvedDispute: AdvancedDispute = {
      ...disputeEntity,
      evidenceIds: dispute.evidenceIds,
      escalationLevel: dispute.escalationLevel,
      priority: dispute.priority,
      estimatedResolutionDate: dispute.estimatedResolutionDate
    };
    
    // Save updated dispute
    await this.disputeRepository.save(resolvedDispute);
    
    // Log audit
    const auditLog = AuditLogEntity.create(
      'dispute_resolved',
      'dispute',
      resolvedDispute.paymentIntentId,
      resolvedDispute.id,
      { resolution }
    );
    await this.auditLogRepository.save(auditLog);
    
    // Send notification
    await this.notificationService.sendDisputeResolved(resolvedDispute);
    
    return resolvedDispute;
  }

  async getDisputeWorkflow(disputeId: string): Promise<DisputeResolutionWorkflow | null> {
    // Use the repository to fetch the workflow
    const advancedDisputeRepository = this.disputeRepository as any as { findWorkflowByDisputeId: (disputeId: string) => Promise<DisputeResolutionWorkflow | null> };
    return await advancedDisputeRepository.findWorkflowByDisputeId(disputeId);
  }

  async getDisputeEvidence(disputeId: string): Promise<Evidence[]> {
    // Use the repository to fetch evidence
    const advancedDisputeRepository = this.disputeRepository as any as { findEvidenceByDisputeId: (disputeId: string) => Promise<Evidence[]> };
    return await advancedDisputeRepository.findEvidenceByDisputeId(disputeId);
  }

  async updateDisputePriority(disputeId: string, priority: 'low' | 'medium' | 'high' | 'critical'): Promise<AdvancedDispute> {
    const dispute = await this.disputeRepository.findById(disputeId) as AdvancedDispute;
    if (!dispute) {
      throw new Error(`Dispute with ID ${disputeId} not found`);
    }

    // Update priority
    const oldPriority = dispute.priority;
    dispute.priority = priority;
    dispute.updatedAt = new Date();
    
    // Save updated dispute
    await this.disputeRepository.save(dispute);
    
    // Log audit
    const auditLog = AuditLogEntity.create(
      'priority_updated',
      'dispute',
      undefined,
      dispute.id,
      { oldPriority, newPriority: priority }
    );
    await this.auditLogRepository.save(auditLog);
    
    return dispute;
  }

  async getDisputesByPriority(priority: 'low' | 'medium' | 'high' | 'critical'): Promise<AdvancedDispute[]> {
    // Use the repository to fetch disputes by priority
    const advancedDisputeRepository = this.disputeRepository as any as { findByPriority: (priority: 'low' | 'medium' | 'high' | 'critical') => Promise<AdvancedDispute[]> };
    return await advancedDisputeRepository.findByPriority(priority);
  }

  async getDisputesByEscalationLevel(level: number): Promise<AdvancedDispute[]> {
    // Use the repository to fetch disputes by escalation level
    const advancedDisputeRepository = this.disputeRepository as any as { findByEscalationLevel: (level: number) => Promise<AdvancedDispute[]> };
    return await advancedDisputeRepository.findByEscalationLevel(level);
  }

  async getDisputesByEstimatedResolutionDate(from: Date, to: Date): Promise<AdvancedDispute[]> {
    // Use the repository to fetch disputes by estimated resolution date
    const advancedDisputeRepository = this.disputeRepository as any as { findByEstimatedResolutionDate: (from: Date, to: Date) => Promise<AdvancedDispute[]> };
    return await advancedDisputeRepository.findByEstimatedResolutionDate(from, to);
  }

  async cancelDispute(disputeId: string, reason: string): Promise<AdvancedDispute> {
    const dispute = await this.disputeRepository.findById(disputeId) as AdvancedDispute;
    if (!dispute) {
      throw new Error(`Dispute with ID ${disputeId} not found`);
    }

    // Cancel dispute by rejecting it
    const disputeEntity = new DisputeEntity(
      dispute.id,
      dispute.paymentIntentId,
      dispute.status,
      dispute.reason,
      dispute.resolution,
      dispute.evidence,
      dispute.createdAt,
      dispute.updatedAt
    );
    
    // Use the existing reject method
    disputeEntity.reject();
    disputeEntity.resolution = 'Cancelled by user';
    
    // Update advanced properties
    const cancelledDispute: AdvancedDispute = {
      ...disputeEntity,
      evidenceIds: dispute.evidenceIds,
      escalationLevel: dispute.escalationLevel,
      priority: dispute.priority,
      estimatedResolutionDate: dispute.estimatedResolutionDate
    };
    
    // Save updated dispute
    await this.disputeRepository.save(cancelledDispute);
    
    // Log audit
    const auditLog = AuditLogEntity.create(
      'dispute_cancelled',
      'dispute',
      cancelledDispute.paymentIntentId,
      cancelledDispute.id,
      { reason }
    );
    await this.auditLogRepository.save(auditLog);
    
    // Send notification
    await this.notificationService.sendDisputeRejected(cancelledDispute);
    
    return cancelledDispute;
  }

  private calculatePriority(amount: number): 'low' | 'medium' | 'high' | 'critical' {
    if (amount >= 100000) return 'critical'; // $1000+
    if (amount >= 50000) return 'high';      // $500+
    if (amount >= 10000) return 'medium';    // $100+
    return 'low';
  }

  private calculateEstimatedResolutionDate(): Date {
    const estimatedDate = new Date();
    estimatedDate.setDate(estimatedDate.getDate() + 30); // Default 30 days
    return estimatedDate;
  }

  private createResolutionStep(stepType: DisputeResolutionStep['stepType']): DisputeResolutionStep {
    return {
      id: this.generateStepId(),
      stepType,
      status: 'pending',
      createdAt: new Date(),
      updatedAt: new Date()
    };
  }

  private generateEvidenceId(): string {
    return `ev_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private generateWorkflowId(): string {
    return `wf_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private generateStepId(): string {
    return `st_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }
}