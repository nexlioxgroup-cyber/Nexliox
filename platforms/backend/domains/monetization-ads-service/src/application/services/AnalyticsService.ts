export interface AdEvent {
  event_ts: Date;
  campaign_id: string;
  viewer_id_hash: string;
  event_type: 'impression' | 'click' | 'conversion';
  metrics_json: string; // JSON string containing additional metrics
}

export interface PreAggregate {
  date: Date;
  campaign_id: string;
  daily_spend: number;
  ctr: number; // Click-through rate
  fraud_rate: number;
  revenue_by_day: number;
}

export interface AnalyticsService {
  /**
   * Export ad events to ClickHouse for real-time analytics
   * @param events The ad events to export
   */
  exportAdEvents(events: AdEvent[]): Promise<void>;

  /**
   * Export pre-aggregated data to ClickHouse for reporting
   * @param aggregates The pre-aggregated data to export
   */
  exportPreAggregates(aggregates: PreAggregate[]): Promise<void>;

  /**
   * Start the background export process
   * @param intervalMs Export interval in milliseconds
   */
  startBackgroundExport(intervalMs?: number): void;

  /**
   * Stop the background export process
   */
  stopBackgroundExport(): void;
}