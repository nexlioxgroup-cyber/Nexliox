-- Creators table
CREATE TABLE creators (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL UNIQUE,
    tier VARCHAR(20) NOT NULL DEFAULT 'standard',
    kyc_status VARCHAR(20) NOT NULL DEFAULT 'not_submitted',
    payout_ref TEXT,
    settings JSONB,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- Schedules table
CREATE TABLE schedules (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    creator_id UUID NOT NULL REFERENCES creators(id),
    post_spec JSONB NOT NULL,
    scheduled_at TIMESTAMP WITH TIME ZONE NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'draft',
    schedule_token VARCHAR(100) NOT NULL UNIQUE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- Payout requests table
CREATE TABLE payout_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    creator_id UUID NOT NULL REFERENCES creators(id),
    amount DECIMAL(12, 2) NOT NULL,
    currency VARCHAR(3) NOT NULL DEFAULT 'INR',
    status VARCHAR(20) NOT NULL DEFAULT 'pending',
    scheduled_at TIMESTAMP WITH TIME ZONE NOT NULL,
    processed_at TIMESTAMP WITH TIME ZONE,
    failure_reason TEXT,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- Creator events table
CREATE TABLE creator_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    creator_id UUID NOT NULL REFERENCES creators(id),
    video_id UUID,
    post_id UUID,
    event_type VARCHAR(50) NOT NULL,
    metric_values JSONB,
    timestamp TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- Indexes
CREATE INDEX idx_creators_user_id ON creators(user_id);
CREATE INDEX idx_schedules_creator_id ON schedules(creator_id);
CREATE INDEX idx_schedules_scheduled_at ON schedules(scheduled_at);
CREATE INDEX idx_schedules_status ON schedules(status);
CREATE INDEX idx_payout_requests_creator_id ON payout_requests(creator_id);
CREATE INDEX idx_payout_requests_status ON payout_requests(status);
CREATE INDEX idx_creator_events_creator_id ON creator_events(creator_id);
CREATE INDEX idx_creator_events_timestamp ON creator_events(timestamp);
CREATE INDEX idx_creator_events_event_type ON creator_events(event_type);

-- Comments for documentation
COMMENT ON TABLE creators IS 'Stores creator profile information';
COMMENT ON COLUMN creators.id IS 'Unique identifier for the creator';
COMMENT ON COLUMN creators.user_id IS 'Reference to the user ID in the user service';
COMMENT ON COLUMN creators.tier IS 'Creator tier (standard, premium, verified)';
COMMENT ON COLUMN creators.kyc_status IS 'KYC verification status';
COMMENT ON COLUMN creators.payout_ref IS 'Reference to payout information';
COMMENT ON COLUMN creators.settings IS 'JSONB field for creator settings';
COMMENT ON COLUMN creators.created_at IS 'Timestamp when the record was created';
COMMENT ON COLUMN creators.updated_at IS 'Timestamp when the record was last updated';

COMMENT ON TABLE schedules IS 'Stores scheduled content information';
COMMENT ON COLUMN schedules.id IS 'Unique identifier for the schedule';
COMMENT ON COLUMN schedules.creator_id IS 'Reference to the creator';
COMMENT ON COLUMN schedules.post_spec IS 'JSONB field containing the post specification';
COMMENT ON COLUMN schedules.scheduled_at IS 'Timestamp when the post should be published';
COMMENT ON COLUMN schedules.status IS 'Schedule status (draft, scheduled, published, failed, cancelled)';
COMMENT ON COLUMN schedules.schedule_token IS 'Unique token for idempotency';
COMMENT ON COLUMN schedules.created_at IS 'Timestamp when the record was created';
COMMENT ON COLUMN schedules.updated_at IS 'Timestamp when the record was last updated';

COMMENT ON TABLE payout_requests IS 'Stores payout request information';
COMMENT ON COLUMN payout_requests.id IS 'Unique identifier for the payout request';
COMMENT ON COLUMN payout_requests.creator_id IS 'Reference to the creator';
COMMENT ON COLUMN payout_requests.amount IS 'Payout amount';
COMMENT ON COLUMN payout_requests.currency IS 'Currency code (default: INR)';
COMMENT ON COLUMN payout_requests.status IS 'Payout status (pending, processing, completed, failed, cancelled)';
COMMENT ON COLUMN payout_requests.scheduled_at IS 'Timestamp when the payout should be processed';
COMMENT ON COLUMN payout_requests.processed_at IS 'Timestamp when the payout was processed';
COMMENT ON COLUMN payout_requests.failure_reason IS 'Reason for payout failure';
COMMENT ON COLUMN payout_requests.created_at IS 'Timestamp when the record was created';
COMMENT ON COLUMN payout_requests.updated_at IS 'Timestamp when the record was last updated';

COMMENT ON TABLE creator_events IS 'Stores creator events for analytics';
COMMENT ON COLUMN creator_events.id IS 'Unique identifier for the event';
COMMENT ON COLUMN creator_events.creator_id IS 'Reference to the creator';
COMMENT ON COLUMN creator_events.video_id IS 'Reference to a video (optional)';
COMMENT ON COLUMN creator_events.post_id IS 'Reference to a post (optional)';
COMMENT ON COLUMN creator_events.event_type IS 'Type of event';
COMMENT ON COLUMN creator_events.metric_values IS 'JSONB field containing metric values';
COMMENT ON COLUMN creator_events.timestamp IS 'Timestamp when the event occurred';