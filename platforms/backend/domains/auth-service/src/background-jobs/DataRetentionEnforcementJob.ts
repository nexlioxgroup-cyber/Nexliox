import { AuthDataRetentionAdapter } from "../infrastructure/data-retention/AuthDataRetentionAdapter";
import { AUTH_DATA_RETENTION_POLICIES } from "../infrastructure/data-retention/AuthDataRetentionPolicy";

export class DataRetentionEnforcementJob {
  private readonly dataRetentionAdapter: AuthDataRetentionAdapter;
  private enforcementInterval: NodeJS.Timeout | null = null;

  constructor(dataRetentionAdapter: AuthDataRetentionAdapter) {
    this.dataRetentionAdapter = dataRetentionAdapter;
  }

  /**
   * Start enforcing data retention policies
   * @param intervalMs Enforcement interval in milliseconds (default: 86400000ms = 24 hours)
   */
  start(intervalMs: number = 86400000): void {
    if (this.enforcementInterval) {
      console.warn("Data Retention Enforcement Job is already running");
      return;
    }

    console.log(
      `Starting Data Retention Enforcement Job with interval ${intervalMs}ms`,
    );

    // Run immediately on startup
    this.enforceDataRetentionPolicies().catch((error) => {
      console.error("Error during initial data retention enforcement", error);
    });

    this.enforcementInterval = setInterval(async () => {
      try {
        await this.enforceDataRetentionPolicies();
      } catch (error) {
        console.error("Error during data retention enforcement", error);
      }
    }, intervalMs);
  }

  /**
   * Stop enforcing data retention policies
   */
  stop(): void {
    if (this.enforcementInterval) {
      clearInterval(this.enforcementInterval);
      this.enforcementInterval = null;
      console.log("Data Retention Enforcement Job stopped");
    }
  }

  /**
   * Enforce all data retention policies
   */
  private async enforceDataRetentionPolicies(): Promise<void> {
    console.log("Starting data retention enforcement");

    const results: { [key: string]: number } = {};

    for (const policy of AUTH_DATA_RETENTION_POLICIES) {
      try {
        // Calculate cutoff date
        const cutoffDate = new Date();
        cutoffDate.setDate(cutoffDate.getDate() - policy.retentionPeriod);

        // Enforce retention based on policy type
        let count = 0;
        switch (policy.retentionType) {
          case "delete":
            count = await this.dataRetentionAdapter.deleteDataOlderThan(
              policy.dataType,
              cutoffDate,
            );
            break;
          case "anonymize":
            count = await this.dataRetentionAdapter.anonymizeDataOlderThan(
              policy.dataType,
              cutoffDate,
            );
            break;
          case "archive":
            count = await this.dataRetentionAdapter.archiveDataOlderThan(
              policy.dataType,
              cutoffDate,
            );
            break;
        }

        results[policy.dataType] = count;
        console.log(
          `Enforced ${policy.retentionType} policy for ${policy.dataType}: ${count} records processed`,
        );
      } catch (error) {
        console.error(
          `Failed to enforce data retention policy for ${policy.dataType}`,
          error,
        );
      }
    }

    console.log("Data retention enforcement completed", results);
  }
}
