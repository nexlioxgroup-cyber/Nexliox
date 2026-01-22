-- Migration: Create ClickHouse tables for analytics
-- Date: 2023-01-05
-- Author: Nexliox Engineering

-- Create ad_events table for real-time analytics
-- This table stores individual ad events (impressions, clicks, conversions)
CREATE TABLE IF NOT EXISTS ad_events (
    event_ts DateTime,
    campaign_id UUID,
    viewer_id_hash String,
    event_type Enum8('impression' = 1, 'click' = 2, 'conversion' = 3),
    metrics_json String
) ENGINE = MergeTree()
PARTITION BY toYYYYMM(event_ts)
ORDER BY (campaign_id, event_ts);

-- Create pre_aggregates table for reporting
-- This table stores pre-aggregated data for faster reporting queries
CREATE TABLE IF NOT EXISTS pre_aggregates (
    date Date,
    campaign_id UUID,
    daily_spend Decimal(12, 2),
    ctr Decimal(5, 4),
    fraud_rate Decimal(5, 4),
    revenue_by_day Decimal(12, 2)
) ENGINE = MergeTree()
PARTITION BY toYYYYMM(date)
ORDER BY (campaign_id, date);

-- Create materialized view for daily campaign performance
-- This view automatically aggregates data from ad_events
CREATE MATERIALIZED VIEW IF NOT EXISTS campaign_performance_mv
TO pre_aggregates
AS SELECT
    toDate(event_ts) as date,
    campaign_id,
    sumIf(toDecimal128(1, 2), event_type = 'impression') as daily_spend,
    sumIf(toDecimal128(1, 4), event_type = 'click') / 
        nullIf(sumIf(toDecimal128(1, 4), event_type = 'impression'), 0) as ctr,
    toDecimal128(0.01, 4) as fraud_rate, -- Placeholder, would be calculated from actual fraud data
    sumIf(toDecimal128(1, 2), event_type = 'impression') * toDecimal128(0.9, 2) as revenue_by_day
FROM ad_events
GROUP BY toDate(event_ts), campaign_id;