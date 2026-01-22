import { AdvancedDispute } from '../models/AdvancedDispute';
import { Evidence, DisputeResolutionWorkflow } from '../models/AdvancedDispute';
import { DisputeRepository } from './DisputeRepository';

export interface AdvancedDisputeRepository extends DisputeRepository {
  // Evidence management
  saveEvidence(evidence: Evidence): Promise<void>;
  findEvidenceById(id: string): Promise<Evidence | null>;
  findEvidenceByDisputeId(disputeId: string): Promise<Evidence[]>;
  
  // Workflow management
  saveWorkflow(workflow: DisputeResolutionWorkflow): Promise<void>;
  findWorkflowById(id: string): Promise<DisputeResolutionWorkflow | null>;
  findWorkflowByDisputeId(disputeId: string): Promise<DisputeResolutionWorkflow | null>;
  
  // Advanced query methods
  findByPriority(priority: 'low' | 'medium' | 'high' | 'critical'): Promise<AdvancedDispute[]>;
  findByEscalationLevel(level: number): Promise<AdvancedDispute[]>;
  findByEstimatedResolutionDate(from: Date, to: Date): Promise<AdvancedDispute[]>;
  findPendingWithEstimatedResolutionDateBefore(date: Date): Promise<AdvancedDispute[]>;
  
  // Analytics methods
  countByPriority(priority: 'low' | 'medium' | 'high' | 'critical'): Promise<number>;
  countByEscalationLevel(level: number): Promise<number>;
  countByStatus(status: string): Promise<number>;
  getAverageResolutionTime(): Promise<number>; // in days
}