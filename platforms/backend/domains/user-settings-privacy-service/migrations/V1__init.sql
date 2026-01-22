-- User Settings & Privacy Service Initial Migration

-- Users settings table - canonical source of user preferences
CREATE TABLE user_settings (
    user_id UUID PRIMARY KEY,
    privacy JSONB NOT NULL DEFAULT '{}',
    notifications JSONB NOT NULL DEFAULT '{}',
    ad_prefs JSONB NOT NULL DEFAULT '{}',
    feature_flags JSONB NOT NULL DEFAULT '{}',
    connected_accounts JSONB NOT NULL DEFAULT '{}',
    consent_timestamps JSONB NOT NULL DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- Data Subject Requests table
CREATE TABLE dsr_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES user_settings(user_id),
    type VARCHAR(20) NOT NULL CHECK (type IN ('export', 'delete', 'correct')),
    scope JSONB NOT NULL DEFAULT '{}',
    status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'completed', 'failed')),
    requested_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    completed_at TIMESTAMP WITH TIME ZONE,
    region VARCHAR(10) NOT NULL
);

-- Consent audit log table
CREATE TABLE consent_audit (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES user_settings(user_id),
    action VARCHAR(50) NOT NULL,
    details JSONB NOT NULL DEFAULT '{}',
    timestamp TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX idx_user_settings_updated_at ON user_settings(updated_at);
CREATE INDEX idx_dsr_requests_user_id ON dsr_requests(user_id);
CREATE INDEX idx_dsr_requests_status ON dsr_requests(status);
CREATE INDEX idx_dsr_requests_requested_at ON dsr_requests(requested_at);
CREATE INDEX idx_consent_audit_user_id ON consent_audit(user_id);
CREATE INDEX idx_consent_audit_action ON consent_audit(action);
CREATE INDEX idx_consent_audit_timestamp ON consent_audit(timestamp);
CREATE INDEX idx_consent_audit_user_timestamp ON consent_audit(user_id, timestamp);

-- Triggers for automatic timestamp updates
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_user_settings_updated_at 
    BEFORE UPDATE ON user_settings 
    FOR EACH ROW 
    EXECUTE FUNCTION update_updated_at_column();