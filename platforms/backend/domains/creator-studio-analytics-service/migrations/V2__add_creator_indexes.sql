-- Add additional indexes for better query performance

-- Index for creator tier and KYC status for filtering
CREATE INDEX idx_creators_tier_kyc ON creators(tier, kyc_status);

-- Index for schedule tokens for faster lookups
CREATE INDEX idx_schedules_token ON schedules(schedule_token);

-- Index for payout request currency and status
CREATE INDEX idx_payout_requests_currency_status ON payout_requests(currency, status);

-- Index for creator events by event type and timestamp for analytics
CREATE INDEX idx_creator_events_type_timestamp ON creator_events(event_type, timestamp);

-- Index for creator events by video_id and post_id
CREATE INDEX idx_creator_events_content ON creator_events(video_id, post_id);