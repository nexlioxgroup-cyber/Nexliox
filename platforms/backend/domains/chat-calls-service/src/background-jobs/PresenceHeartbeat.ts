import { PresenceService } from "../application/services/PresenceService";
import { PresenceStatus } from "../domain/models/Presence";

export class PresenceHeartbeat {
  private intervalId: any = null;
  private presenceService: PresenceService | null = null;
  private webSocketServer: any = null;

  constructor() {}

  /**
   * Set the presence service dependency
   * @param presenceService The presence service to use
   */
  setPresenceService(presenceService: PresenceService): void {
    this.presenceService = presenceService;
  }

  /**
   * Set the WebSocket server dependency
   * @param webSocketServer The WebSocket server to use
   */
  setWebSocketServer(webSocketServer: any): void {
    this.webSocketServer = webSocketServer;
  }

  /**
   * Start the presence heartbeat to periodically update user presence
   * @param intervalMs Interval in milliseconds (default: 30000ms = 30 seconds)
   */
  start(intervalMs: number = 30000): void {
    if (this.intervalId) {
      console.warn("Presence Heartbeat is already running");
      return;
    }

    console.log(`Starting Presence Heartbeat with interval ${intervalMs}ms`);

    this.intervalId = setInterval(async () => {
      try {
        await this.updatePresence();
      } catch (error) {
        console.error("Error during presence update", error);
      }
    }, intervalMs);
  }

  /**
   * Stop the presence heartbeat
   */
  stop(): void {
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
      console.log("Presence Heartbeat stopped");
    }
  }

  /**
   * Update user presence status based on WebSocket connections
   */
  private async updatePresence(): Promise<void> {
    console.debug("Running presence update");

    if (!this.presenceService) {
      console.warn("Presence service not available");
      return;
    }

    try {
      // If we have a WebSocket server, we can determine online users from active connections
      if (this.webSocketServer && this.webSocketServer.userConnections) {
        // Get all currently connected users
        const connectedUsers = Array.from(
          this.webSocketServer.userConnections.keys(),
        );

        // Update presence for each connected user
        for (const userId of connectedUsers) {
          // Check if user has active connections
          const userConnections =
            this.webSocketServer.userConnections.get(userId);
          if (userConnections && userConnections.size > 0) {
            // User is online
            await this.presenceService.updateUserPresence(
              userId as string,
              PresenceStatus.ONLINE,
              {
                connectionCount: userConnections.size,
                lastActivity: new Date().toISOString(),
              },
            );
          }
        }

        console.debug(
          `Updated presence for ${connectedUsers.length} connected users`,
        );
      }

      // Clean up stale presences
      await this.presenceService.cleanupStalePresences();

      console.debug("Presence update completed");
    } catch (error) {
      console.error("Error updating presence:", error);
    }
  }
}
