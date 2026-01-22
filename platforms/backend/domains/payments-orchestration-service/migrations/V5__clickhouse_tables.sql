-- Migration: Create ClickHouse tables for analytics
-- Date: 2023-01-05
-- Author: Nexliox Engineering

-- Create payment_events table for real-time analytics
-- This table stores individual payment events (payment intents, payouts, refunds)
CREATE TABLE IF NOT EXISTS payment_events (
    event_ts DateTime,
    payment_intent_id String,
    user_id String,
    event_type Enum8('payment_intent_created' = 1, 'payment_intent_captured' = 2, 'payment_intent_failed' = 3, 'refund_created' = 4, 'payout_initiated' = 5, 'payout_completed' = 6, 'payout_failed' = 7),
    amount Int64,
    currency String,
    status String,
    metadata_json String
) ENGINE = MergeTree()
PARTITION BY toYYYYMM(event_ts)
ORDER BY (user_id, event_ts);

-- Create payment_aggregates table for reporting
-- This table stores pre-aggregated data for faster reporting queries
CREATE TABLE IF NOT EXISTS payment_aggregates (
    date Date,
    user_id String,
    total_payments Int64,
    total_payment_amount Int64,
    total_refunds Int64,
    total_refund_amount Int64,
    total_payouts Int64,
    total_payout_amount Int64,
    success_rate Float64
) ENGINE = MergeTree()
PARTITION BY toYYYYMM(date)
ORDER BY (user_id, date);

-- Create materialized view for daily payment performance
-- This view automatically aggregates data from payment_events
CREATE MATERIALIZED VIEW IF NOT EXISTS payment_performance_mv
TO payment_aggregates
AS SELECT
    toDate(event_ts) as date,
    user_id,
    countIf(event_type IN ('payment_intent_created', 'payment_intent_captured')) as total_payments,
    sumIf(amount, event_type IN ('payment_intent_created', 'payment_intent_captured')) as total_payment_amount,
    countIf(event_type = 'refund_created') as total_refunds,
    sumIf(amount, event_type = 'refund_created') as total_refund_amount,
    countIf(event_type IN ('payout_initiated', 'payout_completed')) as total_payouts,
    sumIf(amount, event_type IN ('payout_initiated', 'payout_completed')) as total_payout_amount,
    (countIf(event_type IN ('payment_intent_captured')) * 1.0 / 
     greatest(countIf(event_type IN ('payment_intent_created', 'payment_intent_captured')), 1)) as success_rate
FROM payment_events
GROUP BY toDate(event_ts), user_id;

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_payment_events_user_id ON payment_events (user_id);
CREATE INDEX IF NOT EXISTS idx_payment_events_event_type ON payment_events (event_type);
CREATE INDEX IF NOT EXISTS idx_payment_events_event_ts ON payment_events (event_ts);

CREATE INDEX IF NOT EXISTS idx_payment_aggregates_user_id ON payment_aggregates (user_id);
CREATE INDEX IF NOT EXISTS idx_payment_aggregates_date ON payment_aggregates (date);