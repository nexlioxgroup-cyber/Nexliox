import { ModelVersion } from "@domain/models/ModelVersion";
import { ModelVersionRepository } from "@domain/repositories/ModelVersionRepository";

export interface DriftDetectionResult {
  modelId: string;
  modelName: string;
  modelVersion: string;
  driftScore: number;
  isDrifted: boolean;
  timestamp: Date;
  details?: DriftDetails;
}

export interface DriftDetails {
  // Statistical measures
  meanDifference?: number;
  varianceDifference?: number;
  klDivergence?: number;
  ksStatistic?: number;

  // Feature-specific drift
  featureDrift?: Record<string, number>;

  // Temporal drift
  temporalDrift?: {
    hour: number;
    day: number;
    week: number;
  };

  // Concept drift indicators
  accuracyDrop?: number;
  latencyIncrease?: number;
}

export interface DriftAlert {
  id: string;
  modelId: string;
  modelName: string;
  modelVersion: string;
  driftScore: number;
  severity: "low" | "medium" | "high" | "critical";
  timestamp: Date;
  message: string;
  resolved: boolean;
  resolvedAt?: Date;
  resolvedBy?: string;
}

export class ModelDriftDetectionService {
  private readonly DRIFT_THRESHOLD = 0.2;
  private readonly HIGH_DRIFT_THRESHOLD = 0.5;
  private readonly CRITICAL_DRIFT_THRESHOLD = 0.8;

  constructor(private modelRepository: ModelVersionRepository) {}

  /**
   * Detect drift for a specific model using statistical methods
   * @param model The model to check for drift
   * @param referenceData Reference data for comparison
   * @param currentData Current data to compare against reference
   * @returns Drift detection result
   */
  async detectDrift(
    model: ModelVersion,
    referenceData: any[],
    currentData: any[],
  ): Promise<DriftDetectionResult> {
    // Calculate drift score using multiple statistical methods
    const driftScore = this.calculateCompositeDriftScore(
      referenceData,
      currentData,
    );

    // Determine if model has drifted
    const isDrifted = driftScore > this.DRIFT_THRESHOLD;

    // Create detailed drift information
    const details: DriftDetails = {
      meanDifference: this.calculateMeanDifference(referenceData, currentData),
      varianceDifference: this.calculateVarianceDifference(
        referenceData,
        currentData,
      ),
      klDivergence: this.calculateKLDivergence(referenceData, currentData),
      ksStatistic: this.calculateKolmogorovSmirnovStatistic(
        referenceData,
        currentData,
      ),
    };

    return {
      modelId: model.id,
      modelName: model.modelName,
      modelVersion: model.version,
      driftScore,
      isDrifted,
      timestamp: new Date(),
      details,
    };
  }

  /**
   * Detect drift for all models
   * @returns Array of drift detection results
   */
  async detectDriftForAllModels(): Promise<DriftDetectionResult[]> {
    const models = await this.modelRepository.findAll();
    const results: DriftDetectionResult[] = [];

    // In a real implementation, we would collect actual data for comparison
    // For this example, we'll simulate the process
    for (const model of models) {
      // Simulate collecting reference and current data
      const referenceData = this.generateSimulatedData(1000);
      const currentData = this.generateSimulatedData(1000);

      const result = await this.detectDrift(model, referenceData, currentData);
      results.push(result);

      // Update model drift score in repository
      await this.modelRepository.updateDriftScore(model.id, result.driftScore);
    }

    return results;
  }

  /**
   * Generate drift alert based on detection result
   * @param result Drift detection result
   * @returns Drift alert or null if no alert needed
   */
  generateDriftAlert(result: DriftDetectionResult): DriftAlert | null {
    if (!result.isDrifted) {
      return null;
    }

    let severity: "low" | "medium" | "high" | "critical" = "low";
    let message = `Model ${result.modelName} v${result.modelVersion} has drifted`;

    if (result.driftScore >= this.CRITICAL_DRIFT_THRESHOLD) {
      severity = "critical";
      message += ` (CRITICAL drift score: ${result.driftScore.toFixed(4)})`;
    } else if (result.driftScore >= this.HIGH_DRIFT_THRESHOLD) {
      severity = "high";
      message += ` (HIGH drift score: ${result.driftScore.toFixed(4)})`;
    } else {
      severity = "medium";
      message += ` (MEDIUM drift score: ${result.driftScore.toFixed(4)})`;
    }

    return {
      id: `alert_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      modelId: result.modelId,
      modelName: result.modelName,
      modelVersion: result.modelVersion,
      driftScore: result.driftScore,
      severity,
      timestamp: new Date(),
      message,
      resolved: false,
    };
  }

  /**
   * Calculate composite drift score using multiple statistical methods
   * @param referenceData Reference data
   * @param currentData Current data
   * @returns Composite drift score (0-1)
   */
  private calculateCompositeDriftScore(
    referenceData: any[],
    currentData: any[],
  ): number {
    // Calculate multiple drift metrics
    const meanDiff = Math.abs(
      this.calculateMeanDifference(referenceData, currentData),
    );
    const varDiff = Math.abs(
      this.calculateVarianceDifference(referenceData, currentData),
    );
    const klDiv = this.calculateKLDivergence(referenceData, currentData);
    const ksStat = this.calculateKolmogorovSmirnovStatistic(
      referenceData,
      currentData,
    );

    // Normalize and combine metrics (weights can be adjusted)
    const normalizedMeanDiff = Math.min(meanDiff, 1);
    const normalizedVarDiff = Math.min(varDiff, 1);
    const normalizedKlDiv = Math.min(klDiv, 1);
    const normalizedKsStat = Math.min(ksStat, 1);

    // Weighted average
    const compositeScore =
      normalizedMeanDiff * 0.25 +
      normalizedVarDiff * 0.25 +
      normalizedKlDiv * 0.25 +
      normalizedKsStat * 0.25;

    // Ensure score is between 0 and 1
    return Math.max(0, Math.min(1, compositeScore));
  }

  /**
   * Calculate mean difference between two datasets
   * @param referenceData Reference data
   * @param currentData Current data
   * @returns Mean difference
   */
  private calculateMeanDifference(
    referenceData: any[],
    currentData: any[],
  ): number {
    if (referenceData.length === 0 || currentData.length === 0) {
      return 0;
    }

    const refMean =
      referenceData.reduce(
        (sum, val) => sum + (typeof val === "number" ? val : 0),
        0,
      ) / referenceData.length;
    const currMean =
      currentData.reduce(
        (sum, val) => sum + (typeof val === "number" ? val : 0),
        0,
      ) / currentData.length;

    return Math.abs(refMean - currMean);
  }

  /**
   * Calculate variance difference between two datasets
   * @param referenceData Reference data
   * @param currentData Current data
   * @returns Variance difference
   */
  private calculateVarianceDifference(
    referenceData: any[],
    currentData: any[],
  ): number {
    if (referenceData.length === 0 || currentData.length === 0) {
      return 0;
    }

    const refMean =
      referenceData.reduce(
        (sum, val) => sum + (typeof val === "number" ? val : 0),
        0,
      ) / referenceData.length;
    const currMean =
      currentData.reduce(
        (sum, val) => sum + (typeof val === "number" ? val : 0),
        0,
      ) / currentData.length;

    const refVariance =
      referenceData.reduce(
        (sum, val) =>
          sum + Math.pow((typeof val === "number" ? val : 0) - refMean, 2),
        0,
      ) / referenceData.length;
    const currVariance =
      currentData.reduce(
        (sum, val) =>
          sum + Math.pow((typeof val === "number" ? val : 0) - currMean, 2),
        0,
      ) / currentData.length;

    return Math.abs(refVariance - currVariance);
  }

  /**
   * Calculate Kullback-Leibler divergence between two datasets
   * @param referenceData Reference data
   * @param currentData Current data
   * @returns KL divergence
   */
  private calculateKLDivergence(
    referenceData: any[],
    currentData: any[],
  ): number {
    if (referenceData.length === 0 || currentData.length === 0) {
      return 0;
    }

    // Create histograms
    const refHist = this.createHistogram(referenceData);
    const currHist = this.createHistogram(currentData);

    // Calculate KL divergence
    let klDiv = 0;
    for (const key in refHist) {
      const p = refHist[key] || 0;
      const q = currHist[key] || 0;

      if (p > 0 && q > 0) {
        klDiv += p * Math.log(p / q);
      }
    }

    return klDiv;
  }

  /**
   * Calculate Kolmogorov-Smirnov statistic between two datasets
   * @param referenceData Reference data
   * @param currentData Current data
   * @returns KS statistic
   */
  private calculateKolmogorovSmirnovStatistic(
    referenceData: any[],
    currentData: any[],
  ): number {
    if (referenceData.length === 0 || currentData.length === 0) {
      return 0;
    }

    // Sort data
    const sortedRef = referenceData
      .slice()
      .sort(
        (a, b) =>
          (typeof a === "number" ? a : 0) - (typeof b === "number" ? b : 0),
      );
    const sortedCurr = currentData
      .slice()
      .sort(
        (a, b) =>
          (typeof a === "number" ? a : 0) - (typeof b === "number" ? b : 0),
      );

    // Calculate empirical distribution functions
    let maxDiff = 0;
    let i = 0,
      j = 0;

    while (i < sortedRef.length && j < sortedCurr.length) {
      const refVal = typeof sortedRef[i] === "number" ? sortedRef[i] : 0;
      const currVal = typeof sortedCurr[j] === "number" ? sortedCurr[j] : 0;

      const refCDF = (i + 1) / sortedRef.length;
      const currCDF = (j + 1) / sortedCurr.length;

      maxDiff = Math.max(maxDiff, Math.abs(refCDF - currCDF));

      if (refVal <= currVal) {
        i++;
      } else {
        j++;
      }
    }

    return maxDiff;
  }

  /**
   * Create histogram from data
   * @param data Input data
   * @returns Histogram
   */
  private createHistogram(data: any[]): Record<string, number> {
    const hist: Record<string, number> = {};
    const bucketCount = 10;

    // Find min and max values
    let min = Infinity;
    let max = -Infinity;

    for (const val of data) {
      if (typeof val === "number") {
        min = Math.min(min, val);
        max = Math.max(max, val);
      }
    }

    if (min === Infinity || max === -Infinity) {
      return hist;
    }

    const bucketSize = (max - min) / bucketCount;

    // Create buckets
    for (const val of data) {
      if (typeof val === "number") {
        const bucketIndex = Math.floor((val - min) / bucketSize);
        const bucketKey = bucketIndex.toString();
        hist[bucketKey] = (hist[bucketKey] || 0) + 1;
      }
    }

    // Normalize histogram
    const totalCount = data.length;
    for (const key in hist) {
      hist[key] = hist[key] / totalCount;
    }

    return hist;
  }

  /**
   * Generate simulated data for testing
   * @param count Number of data points to generate
   * @returns Array of simulated data points
   */
  private generateSimulatedData(count: number): any[] {
    const data: number[] = [];
    for (let i = 0; i < count; i++) {
      // Generate random data with some distribution
      data.push(Math.random() * 100);
    }
    return data;
  }
}
