import { config } from '../../../config/app-config';

export interface Alert {
  severity: 'info' | 'warning' | 'critical';
  title: string;
  message: string;
  timestamp: Date;
  metadata?: Record<string, any>;
}

export class AlertingService {
  private config: any;
  private alertWebhookUrl?: string;
  private alertEmailRecipients?: string[];

  constructor() {
    this.config = config;
    // Extract alert configuration from the config
    this.alertWebhookUrl = process.env.NEXLIOX_VIDEO_ALERT_WEBHOOK_URL;
    this.alertEmailRecipients = process.env.NEXLIOX_VIDEO_ALERT_EMAIL_RECIPIENTS?.split(',') || [];
  }

  /**
   * Send an alert for transcoding failures
   * @param error The error that occurred
   * @param videoId The ID of the video that failed to transcode
   * @param profile The transcoding profile that failed
   */
  async sendTranscodingFailureAlert(
    error: Error, 
    videoId: string, 
    profile: string
  ): Promise<void> {
    const alert: Alert = {
      severity: 'critical',
      title: 'Transcoding Failure',
      message: `Failed to transcode video ${videoId} with profile ${profile}`,
      timestamp: new Date(),
      metadata: {
        videoId,
        profile,
        errorMessage: error.message,
        stackTrace: error.stack,
      }
    };

    await this.sendAlert(alert);
  }

  /**
   * Send an alert for fraud detection
   * @param videoId The ID of the video flagged as fraudulent
   * @param reasons The reasons for flagging as fraudulent
   * @param userId The ID of the user who uploaded the video
   */
  async sendFraudDetectionAlert(
    videoId: string, 
    reasons: string[], 
    userId: string
  ): Promise<void> {
    const alert: Alert = {
      severity: 'warning',
      title: 'Fraud Detection',
      message: `Video ${videoId} flagged as potentially fraudulent`,
      timestamp: new Date(),
      metadata: {
        videoId,
        userId,
        reasons,
      }
    };

    await this.sendAlert(alert);
  }

  /**
   * Send an alert for copyright matches
   * @param videoId The ID of the video with copyright matches
   * @param matchScore The match score
   * @param referenceId The reference ID of the matched content
   */
  async sendCopyrightMatchAlert(
    videoId: string, 
    matchScore: number, 
    referenceId: string
  ): Promise<void> {
    const alert: Alert = {
      severity: matchScore > 0.9 ? 'critical' : 'warning',
      title: 'Copyright Match Detected',
      message: `Video ${videoId} matched copyrighted content with score ${matchScore}`,
      timestamp: new Date(),
      metadata: {
        videoId,
        referenceId,
        matchScore,
      }
    };

    await this.sendAlert(alert);
  }

  /**
   * Send a generic alert
   * @param alert The alert to send
   */
  async sendAlert(alert: Alert): Promise<void> {
    try {
      console.log(`[${alert.severity.toUpperCase()}] ${alert.title}: ${alert.message}`, alert.metadata);
      
      // Send to webhook if configured
      if (this.alertWebhookUrl) {
        await this.sendToWebhook(alert);
      }
      
      // Send email if configured
      if (this.alertEmailRecipients && this.alertEmailRecipients.length > 0) {
        await this.sendEmailAlert(alert);
      }
      
      // Log to monitoring system
      this.logToMonitoring(alert);
    } catch (error) {
      console.error('Failed to send alert:', error);
    }
  }

  /**
   * Send alert to webhook
   * @param alert The alert to send
   */
  private async sendToWebhook(alert: Alert): Promise<void> {
    try {
      // In a real implementation, this would send an HTTP POST request to the webhook URL
      // For now, we'll just log that it would happen
      console.log(`Sending alert to webhook: ${this.alertWebhookUrl}`, alert);
      
      // Example implementation:
      /*
      await fetch(this.alertWebhookUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(alert),
      });
      */
    } catch (error) {
      console.error('Failed to send alert to webhook:', error);
      throw error;
    }
  }

  /**
   * Send email alert
   * @param alert The alert to send
   */
  private async sendEmailAlert(alert: Alert): Promise<void> {
    try {
      // In a real implementation, this would send an email to the recipients
      // For now, we'll just log that it would happen
      if (this.alertEmailRecipients) {
        console.log(`Sending email alert to: ${this.alertEmailRecipients.join(', ')}`, alert);
      }
    } catch (error) {
      console.error('Failed to send email alert:', error);
      throw error;
    }
  }

  /**
   * Log alert to monitoring system
   * @param alert The alert to log
   */
  private logToMonitoring(alert: Alert): void {
    // In a real implementation, this would log to a monitoring system like Prometheus, Datadog, etc.
    // For now, we'll just log to console
    console.log(`[MONITORING] Alert logged: ${alert.title}`, {
      severity: alert.severity,
      timestamp: alert.timestamp.toISOString(),
      ...alert.metadata
    });
  }

  /**
   * Check if alerting is configured
   * @returns Whether alerting is configured
   */
  /**
   * Send an alert for DMCA takedown
   * @param videoId The ID of the video subject to DMCA takedown
   * @param filerUserId The ID of the user who filed the DMCA takedown
   * @param reason The reason for the DMCA takedown
   */
  async sendDMCATakedownAlert(
    videoId: string, 
    filerUserId: string, 
    reason: string
  ): Promise<void> {
    const alert: Alert = {
      severity: 'critical',
      title: 'DMCA Takedown Filed',
      message: `DMCA takedown filed for video ${videoId} by user ${filerUserId}`,
      timestamp: new Date(),
      metadata: {
        videoId,
        filerUserId,
        reason,
      }
    };

    await this.sendAlert(alert);
  }

  isConfigured(): boolean {
    return !!this.alertWebhookUrl || (this.alertEmailRecipients ? this.alertEmailRecipients.length > 0 : false);
  }
}