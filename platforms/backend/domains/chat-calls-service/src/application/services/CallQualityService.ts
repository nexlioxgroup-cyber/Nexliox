import { CallSession } from "../../domain/models/CallSession";

export interface CallQualityMetrics {
  packetLoss: number; // Percentage
  rtt: number; // Round-trip time in milliseconds
  jitter: number; // Jitter in milliseconds
  bitrate: number; // Current bitrate in kbps
  timestamp: number; // Unix timestamp
}

export interface QoSAction {
  type: "REDUCE_BITRATE" | "NOTIFY_USER" | "END_CALL";
  reason: string;
  severity: "LOW" | "MEDIUM" | "HIGH";
  timestamp: number;
}

export class CallQualityService {
  private qualityMetrics: Map<string, CallQualityMetrics[]> = new Map(); // callSessionId -> metrics
  private qosActions: Map<string, QoSAction[]> = new Map(); // callSessionId -> actions

  /**
   * Record call quality metrics
   * @param callSessionId The call session ID
   * @param metrics The quality metrics
   */
  public recordMetrics(
    callSessionId: string,
    metrics: CallQualityMetrics,
  ): void {
    if (!this.qualityMetrics.has(callSessionId)) {
      this.qualityMetrics.set(callSessionId, []);
    }

    const metricsList = this.qualityMetrics.get(callSessionId)!;
    metricsList.push(metrics);

    // Keep only the last 100 metrics entries to prevent memory issues
    if (metricsList.length > 100) {
      metricsList.shift();
    }
  }

  /**
   * Analyze call quality and apply QoS mechanisms
   * @param callSessionId The call session ID
   * @returns QoS action if needed, null otherwise
   */
  public analyzeAndApplyQoS(callSessionId: string): QoSAction | null {
    const metricsList = this.qualityMetrics.get(callSessionId);
    if (!metricsList || metricsList.length === 0) {
      return null;
    }

    // Get the last 10 metrics for analysis (last ~30 seconds if metrics are recorded every 3 seconds)
    const recentMetrics = metricsList.slice(-10);

    // Calculate averages
    const avgPacketLoss =
      recentMetrics.reduce((sum, m) => sum + m.packetLoss, 0) /
      recentMetrics.length;
    const avgRTT =
      recentMetrics.reduce((sum, m) => sum + m.rtt, 0) / recentMetrics.length;

    // Check for QoS conditions
    // Specification: Packet-loss > 8% or RTT > 300ms for >30s → reduce bitrate + notify user

    // Check if conditions are met for more than 30 seconds (10 metrics at 3-second intervals)
    const packetLossExceeded =
      recentMetrics.filter((m) => m.packetLoss > 8).length >= 8; // 80% of recent metrics
    const rttExceeded = recentMetrics.filter((m) => m.rtt > 300).length >= 8; // 80% of recent metrics

    if (packetLossExceeded || rttExceeded) {
      // Get existing actions to avoid duplicates
      const existingActions = this.qosActions.get(callSessionId) || [];
      const recentActions = existingActions.filter(
        (a) => a.type === "REDUCE_BITRATE" && Date.now() - a.timestamp < 60000, // Within last minute
      );

      // Only apply action if we haven't done so recently
      if (recentActions.length === 0) {
        const action: QoSAction = {
          type: "REDUCE_BITRATE",
          reason: packetLossExceeded
            ? `High packet loss (${avgPacketLoss.toFixed(1)}%) for extended period`
            : `High RTT (${avgRTT.toFixed(1)}ms) for extended period`,
          severity: "MEDIUM",
          timestamp: Date.now(),
        };

        // Record the action
        if (!this.qosActions.has(callSessionId)) {
          this.qosActions.set(callSessionId, []);
        }
        this.qosActions.get(callSessionId)!.push(action);

        // Also add a notification action
        const notifyAction: QoSAction = {
          type: "NOTIFY_USER",
          reason: action.reason,
          severity: "LOW",
          timestamp: Date.now(),
        };
        this.qosActions.get(callSessionId)!.push(notifyAction);

        return action;
      }
    }

    return null;
  }

  /**
   * Get recent quality metrics for a call session
   * @param callSessionId The call session ID
   * @param limit Number of recent metrics to return (default: 10)
   * @returns Recent quality metrics
   */
  public getRecentMetrics(
    callSessionId: string,
    limit: number = 10,
  ): CallQualityMetrics[] {
    const metricsList = this.qualityMetrics.get(callSessionId);
    if (!metricsList) {
      return [];
    }

    return metricsList.slice(-limit);
  }

  /**
   * Get QoS actions taken for a call session
   * @param callSessionId The call session ID
   * @returns QoS actions
   */
  public getQoSActions(callSessionId: string): QoSAction[] {
    return this.qosActions.get(callSessionId) || [];
  }

  /**
   * Clear data for a call session (when call ends)
   * @param callSessionId The call session ID
   */
  public clearCallData(callSessionId: string): void {
    this.qualityMetrics.delete(callSessionId);
    this.qosActions.delete(callSessionId);
  }
}
