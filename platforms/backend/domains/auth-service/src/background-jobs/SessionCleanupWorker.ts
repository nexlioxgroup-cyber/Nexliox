import { AuthService } from "../application/services/AuthService";

export class SessionCleanupWorker {
  private readonly authService: AuthService;
  private cleanupInterval: NodeJS.Timeout | null = null;

  constructor(authService: AuthService) {
    this.authService = authService;
  }

  /**
   * Start cleaning up expired sessions and refresh tokens
   * @param intervalMs Cleanup interval in milliseconds (default: 300000ms = 5 minutes)
   */
  start(intervalMs: number = 300000): void {
    if (this.cleanupInterval) {
      console.warn("Session Cleanup Worker is already running");
      return;
    }

    console.log(
      `Starting Session Cleanup Worker with interval ${intervalMs}ms`,
    );

    this.cleanupInterval = setInterval(async () => {
      try {
        await this.cleanupSessions();
      } catch (error) {
        console.error("Error cleaning up sessions", error);
      }
    }, intervalMs);
  }

  /**
   * Stop cleaning up expired sessions
   */
  stop(): void {
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval);
      this.cleanupInterval = null;
      console.log("Session Cleanup Worker stopped");
    }
  }

  /**
   * Clean up expired sessions and refresh tokens
   */
  private async cleanupSessions(): Promise<void> {
    console.debug("Cleaning up expired sessions and refresh tokens");

    try {
      // Clean up expired sessions
      const expiredSessionsCount =
        await this.authService.cleanupExpiredSessions();

      // Clean up expired refresh tokens
      const expiredTokensCount =
        await this.authService.cleanupExpiredRefreshTokens();

      console.debug(
        `Session cleanup completed. Deleted ${expiredSessionsCount} expired sessions and ${expiredTokensCount} expired refresh tokens`,
      );
    } catch (error) {
      console.error("Error during session cleanup", error);
      throw error;
    }
  }
}
