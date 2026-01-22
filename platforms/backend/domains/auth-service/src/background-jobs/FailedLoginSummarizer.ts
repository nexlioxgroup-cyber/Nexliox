import { AuthService } from "../application/services/AuthService";

export class FailedLoginSummarizer {
  private readonly authService: AuthService;
  private summarizationInterval: NodeJS.Timeout | null = null;

  constructor(authService: AuthService) {
    this.authService = authService;
  }

  /**
   * Start summarizing failed login attempts for fraud detection
   * @param intervalMs Summarization interval in milliseconds (default: 900000ms = 15 minutes)
   */
  start(intervalMs: number = 900000): void {
    if (this.summarizationInterval) {
      console.warn("Failed Login Summarizer is already running");
      return;
    }

    console.log(
      `Starting Failed Login Summarizer with interval ${intervalMs}ms`,
    );

    this.summarizationInterval = setInterval(async () => {
      try {
        await this.summarizeFailedLogins();
      } catch (error) {
        console.error("Error summarizing failed logins", error);
      }
    }, intervalMs);
  }

  /**
   * Stop summarizing failed login attempts
   */
  stop(): void {
    if (this.summarizationInterval) {
      clearInterval(this.summarizationInterval);
      this.summarizationInterval = null;
      console.log("Failed Login Summarizer stopped");
    }
  }

  /**
   * Summarize failed login attempts and send to Fraud/SIEM systems
   */
  private async summarizeFailedLogins(): Promise<void> {
    console.debug("Summarizing failed login attempts");

    try {
      // Get failed login attempts from the last 15 minutes
      const endDate = new Date();
      const startDate = new Date(endDate.getTime() - 15 * 60 * 1000); // 15 minutes ago

      const failedLogins = await this.authService.getFailedLoginAttempts(
        startDate,
        endDate,
      );

      if (failedLogins.length === 0) {
        console.debug("No failed login attempts to summarize");
        return;
      }

      // Aggregate data by IP hash
      const ipAggregates: Record<
        string,
        {
          count: number;
          identifiers: Set<string>;
          firstAttempt: Date;
          lastAttempt: Date;
        }
      > = {};

      // Aggregate data by identifier
      const identifierAggregates: Record<
        string,
        {
          count: number;
          ipHashes: Set<string>;
          firstAttempt: Date;
          lastAttempt: Date;
        }
      > = {};

      // Process each failed login attempt
      for (const failedLogin of failedLogins) {
        // Aggregate by IP
        if (!ipAggregates[failedLogin.ipHash]) {
          ipAggregates[failedLogin.ipHash] = {
            count: 0,
            identifiers: new Set(),
            firstAttempt: failedLogin.lastAttemptAt,
            lastAttempt: failedLogin.lastAttemptAt,
          };
        }

        ipAggregates[failedLogin.ipHash].count += failedLogin.count;
        ipAggregates[failedLogin.ipHash].identifiers.add(
          failedLogin.identifier,
        );

        if (
          failedLogin.lastAttemptAt <
          ipAggregates[failedLogin.ipHash].firstAttempt
        ) {
          ipAggregates[failedLogin.ipHash].firstAttempt =
            failedLogin.lastAttemptAt;
        }

        if (
          failedLogin.lastAttemptAt >
          ipAggregates[failedLogin.ipHash].lastAttempt
        ) {
          ipAggregates[failedLogin.ipHash].lastAttempt =
            failedLogin.lastAttemptAt;
        }

        // Aggregate by identifier
        if (!identifierAggregates[failedLogin.identifier]) {
          identifierAggregates[failedLogin.identifier] = {
            count: 0,
            ipHashes: new Set(),
            firstAttempt: failedLogin.lastAttemptAt,
            lastAttempt: failedLogin.lastAttemptAt,
          };
        }

        identifierAggregates[failedLogin.identifier].count += failedLogin.count;
        identifierAggregates[failedLogin.identifier].ipHashes.add(
          failedLogin.ipHash,
        );

        if (
          failedLogin.lastAttemptAt <
          identifierAggregates[failedLogin.identifier].firstAttempt
        ) {
          identifierAggregates[failedLogin.identifier].firstAttempt =
            failedLogin.lastAttemptAt;
        }

        if (
          failedLogin.lastAttemptAt >
          identifierAggregates[failedLogin.identifier].lastAttempt
        ) {
          identifierAggregates[failedLogin.identifier].lastAttempt =
            failedLogin.lastAttemptAt;
        }
      }

      // Identify suspicious patterns
      const suspiciousIPs: string[] = [];
      const suspiciousIdentifiers: string[] = [];

      // IPs with more than 10 failed attempts in 15 minutes
      for (const [ipHash, data] of Object.entries(ipAggregates)) {
        if (data.count > 10) {
          suspiciousIPs.push(ipHash);
          console.warn(
            `Suspicious IP detected: ${ipHash} with ${data.count} failed attempts across ${data.identifiers.size} identifiers`,
          );
        }
      }

      // Identifiers with failed attempts from more than 5 different IPs
      for (const [identifier, data] of Object.entries(identifierAggregates)) {
        if (data.ipHashes.size > 5) {
          suspiciousIdentifiers.push(identifier);
          console.warn(
            `Suspicious identifier detected: ${identifier} with failed attempts from ${data.ipHashes.size} different IPs`,
          );
        }
      }

      // Prepare summary for SIEM/Fraud systems
      const summary = {
        timestamp: new Date(),
        totalAttempts: failedLogins.length,
        uniqueIPs: Object.keys(ipAggregates).length,
        uniqueIdentifiers: Object.keys(identifierAggregates).length,
        suspiciousIPs: suspiciousIPs.length,
        suspiciousIdentifiers: suspiciousIdentifiers.length,
        topIPs: Object.entries(ipAggregates)
          .sort((a, b) => b[1].count - a[1].count)
          .slice(0, 10)
          .map(([ip, data]) => ({
            ipHash: ip,
            count: data.count,
            identifiers: Array.from(data.identifiers).slice(0, 5),
          })),
        topIdentifiers: Object.entries(identifierAggregates)
          .sort((a, b) => b[1].count - a[1].count)
          .slice(0, 10)
          .map(([identifier, data]) => ({
            identifier,
            count: data.count,
            ipCount: data.ipHashes.size,
          })),
      };

      // Log the summary
      console.info("Failed login summary", summary);

      // In a real implementation, you would send this to your SIEM/Fraud detection system
      // await this.sendToSIEM(summary);

      console.debug("Failed login summarization completed");
    } catch (error) {
      console.error("Error summarizing failed logins", error);
    }
  }
}
