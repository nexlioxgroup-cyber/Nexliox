import { Experiment, ExperimentVariant, UserAssignment, ExperimentResult } from './Experiment';
import { ExperimentRepository } from './ExperimentRepository';
import { Pool } from 'pg';
import { v4 as uuidv4 } from 'uuid';

export class ExperimentService {
  private experimentRepository: ExperimentRepository;

  constructor(pool: Pool) {
    this.experimentRepository = new ExperimentRepository(pool);
  }

  /**
   * Get an experiment by ID
   * @param id Experiment ID
   * @returns Experiment or null if not found
   */
  async getExperiment(id: string): Promise<Experiment | null> {
    return await this.experimentRepository.getExperiment(id);
  }

  /**
   * Assign a user to a variant for an experiment
   * @param userId User ID
   * @param experimentId Experiment ID
   * @returns Assigned variant ID
   */
  async assignUserToExperiment(userId: string, experimentId: string): Promise<string> {
    // Check if user is already assigned
    const existingAssignment = await this.experimentRepository.getUserAssignment(userId, experimentId);
    if (existingAssignment) {
      return existingAssignment.variantId;
    }

    // Get the experiment
    const experiment = await this.experimentRepository.getExperiment(experimentId);
    if (!experiment || !experiment.enabled) {
      throw new Error(`Experiment ${experimentId} not found or not enabled`);
    }

    // Check if experiment is active
    const now = new Date();
    if (experiment.startDate > now || (experiment.endDate && experiment.endDate < now)) {
      throw new Error(`Experiment ${experimentId} is not active`);
    }

    // Assign user to a variant based on weights
    const variantId = this.assignVariant(experiment.variants);

    // Save the assignment
    const assignment: UserAssignment = {
      userId,
      experimentId,
      variantId,
      assignedAt: new Date(),
    };

    await this.experimentRepository.assignUser(assignment);

    return variantId;
  }

  /**
   * Assign a variant based on weights
   * @param variants Experiment variants
   * @returns Assigned variant ID
   */
  private assignVariant(variants: ExperimentVariant[]): string {
    // Calculate total weight
    const totalWeight = variants.reduce((sum, variant) => sum + variant.weight, 0);

    // Generate a random number between 0 and total weight
    const random = Math.random() * totalWeight;

    // Find the variant based on the random number
    let currentWeight = 0;
    for (const variant of variants) {
      currentWeight += variant.weight;
      if (random <= currentWeight) {
        return variant.id;
      }
    }

    // Fallback to the first variant
    return variants[0].id;
  }

  /**
   * Record an experiment result
   * @param result Experiment result
   */
  async recordResult(result: ExperimentResult): Promise<void> {
    await this.experimentRepository.recordResult(result);
  }

  /**
   * Get user's assigned variant for an experiment
   * @param userId User ID
   * @param experimentId Experiment ID
   * @returns Assigned variant ID or null if not assigned
   */
  async getUserVariant(userId: string, experimentId: string): Promise<string | null> {
    const assignment = await this.experimentRepository.getUserAssignment(userId, experimentId);
    return assignment ? assignment.variantId : null;
  }

  /**
   * Create a new experiment
   * @param experiment Experiment to create
   */
  async createExperiment(experiment: Omit<Experiment, 'id'>): Promise<string> {
    // In a real implementation, this would save the experiment to the database
    // For now, we'll just return a mock ID
    return uuidv4();
  }

  /**
   * Get experiment results
   * @param experimentId Experiment ID
   * @param metricName Metric name
   * @returns Array of experiment results
   */
  async getResults(experimentId: string, metricName: string): Promise<ExperimentResult[]> {
    return await this.experimentRepository.getResults(experimentId, metricName);
  }
}