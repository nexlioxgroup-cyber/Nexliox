import { AuthService } from "../application/services/AuthService";

export class KeyRotationReconciler {
  private readonly authService: AuthService;
  private reconciliationInterval: NodeJS.Timeout | null = null;

  constructor(authService: AuthService) {
    this.authService = authService;
  }

  /**
   * Start reconciling key rotations and re-signing operations
   * @param intervalMs Reconciliation interval in milliseconds (default: 3600000ms = 1 hour)
   */
  start(intervalMs: number = 3600000): void {
    if (this.reconciliationInterval) {
      console.warn("Key Rotation Reconciler is already running");
      return;
    }

    console.log(
      `Starting Key Rotation Reconciler with interval ${intervalMs}ms`,
    );

    this.reconciliationInterval = setInterval(async () => {
      try {
        await this.reconcileKeyRotations();
      } catch (error) {
        console.error("Error reconciling key rotations", error);
      }
    }, intervalMs);
  }

  /**
   * Stop reconciling key rotations
   */
  stop(): void {
    if (this.reconciliationInterval) {
      clearInterval(this.reconciliationInterval);
      this.reconciliationInterval = null;
      console.log("Key Rotation Reconciler stopped");
    }
  }

  /**
   * Reconcile key rotations and re-sign operations
   */
  private async reconcileKeyRotations(): Promise<void> {
    console.debug("Reconciling key rotations and re-sign operations");

    try {
      // Get current key version from environment
      const currentKeyVersion = process.env.JWT_KEY_VERSION || "v1";

      // Get previous key version (this would typically be stored somewhere)
      // For this implementation, we'll assume v1 is the old version and v2 is the new
      const previousKeyVersion = "v1";

      // If current version is different from previous, we need to re-sign tokens
      if (currentKeyVersion !== previousKeyVersion) {
        console.info(
          `Key rotation detected: ${previousKeyVersion} -> ${currentKeyVersion}`,
        );

        // Re-sign tokens with the new key version
        const updatedCount = await this.authService.reSignTokens(
          previousKeyVersion,
          currentKeyVersion,
        );

        console.info(
          `Re-signed ${updatedCount} tokens with new key version ${currentKeyVersion}`,
        );

        // Publish key rotation completed event
        console.debug("Key rotation reconciliation completed");
      } else {
        console.debug("No key rotation needed");
      }
    } catch (error) {
      console.error("Error reconciling key rotations", error);
    }
  }
}
