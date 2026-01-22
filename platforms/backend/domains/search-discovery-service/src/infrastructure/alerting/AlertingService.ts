import { getConfig } from '@bootstrap/config';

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
    this.config = getConfig();
    this.alertWebhookUrl = this.config.alertWebhookUrl;
    this.alertEmailRecipients = this.config.alertEmailRecipients?.split(',') || [];
  }

  /**
   * Send an alert for indexing failures
   * @param error The error that occurred
   * @param contentId The ID of the content that failed to index
   * @param contentType The type of content that failed to index
   */
  async sendIndexingFailureAlert(
    error: Error, 
    contentId: string, 
    contentType: string
  ): Promise<void> {
    const alert: Alert = {
      severity: 'critical',
      title: 'Indexing Failure',
      message: `Failed to index content ${contentId} of type ${contentType}`,
      timestamp: new Date(),
      metadata: {
        contentId,
        contentType,
        errorMessage: error.message,
        stackTrace: error.stack,
      }
    };

    await this.sendAlert(alert);
  }

  /**
   * Send an alert for semantic drift detection
   * @param driftScore The semantic drift score
   * @param threshold The threshold that was exceeded
   * @param modelVersion The model version being monitored
   */
  async sendSemanticDriftAlert(
    driftScore: number, 
    threshold: number, 
    modelVersion: string
  ): Promise<void> {
    const alert: Alert = {
      severity: driftScore > threshold * 2 ? 'critical' : 'warning',
      title: 'Semantic Drift Detected',
      message: `Semantic drift score ${driftScore} exceeded threshold ${threshold}`,
      timestamp: new Date(),
      metadata: {
        driftScore,
        threshold,
        modelVersion,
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
  isConfigured(): boolean {
    return !!this.alertWebhookUrl || (this.alertEmailRecipients ? this.alertEmailRecipients.length > 0 : false);
  }
}