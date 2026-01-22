import { AuthService } from "../application/services/AuthService";

export class OTPExpirySweeper {
  private readonly authService: AuthService;
  private sweepInterval: NodeJS.Timeout | null = null;

  constructor(authService: AuthService) {
    this.authService = authService;
  }

  /**
   * Start sweeping expired OTP requests
   * @param intervalMs Sweep interval in milliseconds (default: 60000ms = 1 minute)
   */
  start(intervalMs: number = 60000): void {
    if (this.sweepInterval) {
      console.warn("OTP Expiry Sweeper is already running");
      return;
    }

    console.log(`Starting OTP Expiry Sweeper with interval ${intervalMs}ms`);

    this.sweepInterval = setInterval(async () => {
      try {
        await this.sweepExpiredOTPs();
      } catch (error) {
        console.error("Error sweeping expired OTPs", error);
      }
    }, intervalMs);
  }

  /**
   * Stop sweeping expired OTP requests
   */
  stop(): void {
    if (this.sweepInterval) {
      clearInterval(this.sweepInterval);
      this.sweepInterval = null;
      console.log("OTP Expiry Sweeper stopped");
    }
  }

  /**
   * Sweep expired OTP requests and clean them up
   */
  private async sweepExpiredOTPs(): Promise<void> {
    console.debug("Sweeping expired OTP requests");

    try {
      const deletedCount = await this.authService.sweepExpiredOTPs();
      console.debug(
        `OTP expiry sweep completed. Deleted ${deletedCount} expired OTP requests`,
      );
    } catch (error) {
      console.error("Error during OTP expiry sweep", error);
      throw error;
    }
  }
}
