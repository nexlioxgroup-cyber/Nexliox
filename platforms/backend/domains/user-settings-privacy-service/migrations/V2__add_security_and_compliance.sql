-- User Settings & Privacy Service Migration V2
-- Adds encrypted token storage, legal hold, deletion audit, and region-aware processing

-- Add columns for encrypted OAuth token storage
ALTER TABLE user_settings
ADD COLUMN IF NOT EXISTS auto_export_enabled BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS data_retention_days INTEGER DEFAULT 2555; -- 7 years default

-- Update connected_accounts structure to support encrypted tokens
-- The JSONB now stores: { provider: { encrypted_token: {...}, ...account data... } }

-- Create legal hold table for compliance
CREATE TABLE IF NOT EXISTS legal_holds (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES user_settings(user_id),
    reason VARCHAR(255) NOT NULL,
    started_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    expires_at TIMESTAMP WITH TIME ZONE,
    placed_by VARCHAR(100) NOT NULL, -- admin user ID or system
    notes TEXT,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- Create deletion audit table for 90-day retention
CREATE TABLE IF NOT EXISTS deletion_audit (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    dsr_request_id UUID NOT NULL REFERENCES dsr_requests(id),
    region VARCHAR(10),
    data_archived_path TEXT,
    deleted_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    purged_at TIMESTAMP WITH TIME ZONE,
    retention_until TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT (NOW() + INTERVAL '90 days')
);

-- Add region-specific DSR tracking
ALTER TABLE dsr_requests
ADD COLUMN IF NOT EXISTS processed_at TIMESTAMP WITH TIME ZONE,
ADD COLUMN IF NOT EXISTS processor_id VARCHAR(100),
ADD COLUMN IF NOT EXISTS error_message TEXT,
ADD COLUMN IF NOT EXISTS retry_count INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS last_retry_at TIMESTAMP WITH TIME ZONE;

-- Add DSR scope tracking for fine-grained deletion
CREATE TABLE IF NOT EXISTS dsr_scopes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    dsr_request_id UUID NOT NULL REFERENCES dsr_requests(id),
    scope_key VARCHAR(100) NOT NULL,
    scope_value JSONB,
    processed_at TIMESTAMP WITH TIME ZONE,
    status VARCHAR(50) DEFAULT 'pending'
);

-- Create OAuth token refresh log
CREATE TABLE IF NOT EXISTS oauth_token_refreshes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES user_settings(user_id),
    provider VARCHAR(50) NOT NULL,
    refreshed_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    status VARCHAR(20) NOT NULL DEFAULT 'success' CHECK (status IN ('success', 'failed', 'requires_reauth')),
    error_message TEXT,
    new_expires_at TIMESTAMP WITH TIME ZONE,
    old_expires_at TIMESTAMP WITH TIME ZONE
);

-- Create RBAC audit log
CREATE TABLE IF NOT EXISTS rbac_audit (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    action VARCHAR(100) NOT NULL,
    resource VARCHAR(100) NOT NULL,
    allowed BOOLEAN NOT NULL,
    reason TEXT,
    ip_address INET,
    user_agent TEXT,
    timestamp TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- Add indexes for performance
CREATE INDEX IF NOT EXISTS idx_legal_holds_user_id ON legal_holds(user_id);
CREATE INDEX IF NOT EXISTS idx_legal_holds_expires_at ON legal_holds(expires_at);
CREATE INDEX IF NOT EXISTS idx_deletion_audit_user_id ON deletion_audit(user_id);
CREATE INDEX IF NOT EXISTS idx_deletion_audit_retention_until ON deletion_audit(retention_until);
CREATE INDEX IF NOT EXISTS idx_dsr_scopes_dsr_request_id ON dsr_scopes(dsr_request_id);
CREATE INDEX IF NOT EXISTS idx_dsr_scopes_status ON dsr_scopes(status);
CREATE INDEX IF NOT EXISTS idx_oauth_token_refreshes_user_id ON oauth_token_refreshes(user_id, provider);
CREATE INDEX IF NOT EXISTS idx_oauth_token_refreshes_status ON oauth_token_refreshes(status);
CREATE INDEX IF NOT EXISTS idx_rbac_audit_user_id ON rbac_audit(user_id);
CREATE INDEX IF NOT EXISTS idx_rbac_audit_timestamp ON rbac_audit(timestamp);

-- Create function to auto-purge deletion audit records after retention period
CREATE OR REPLACE FUNCTION purge_old_deletion_audit()
RETURNS void AS $$
BEGIN
    UPDATE deletion_audit
    SET purged_at = NOW()
    WHERE retention_until < NOW()
    AND purged_at IS NULL;

    DELETE FROM deletion_audit
    WHERE purged_at IS NOT NULL
    AND purged_at < NOW() - INTERVAL '30 days';
END;
$$ LANGUAGE plpgsql;

-- Create function to expire legal holds automatically
CREATE OR REPLACE FUNCTION expire_legal_holds()
RETURNS void AS $$
BEGIN
    UPDATE legal_holds
    SET expires_at = NOW()
    WHERE expires_at IS NULL
    AND created_at < NOW() - INTERVAL '1 year';
END;
$$ LANGUAGE plpgsql;

-- Create scheduled job to purge old audit records (PostgreSQL 10+)
-- Note: Requires pg_cron extension
-- SELECT cron.schedule('purge-deletion-audit', '0 2 * * *', 'SELECT purge_old_deletion_audit()');

-- Grant appropriate permissions (assuming role-based access)
-- GRANT SELECT, INSERT, UPDATE ON legal_holds TO app_role;
-- GRANT SELECT, INSERT ON deletion_audit TO app_role;
-- GRANT SELECT, INSERT, UPDATE ON oauth_token_refreshes TO app_role;
-- GRANT SELECT, INSERT ON rbac_audit TO app_role;

-- Create view for active legal holds
CREATE OR REPLACE VIEW active_legal_holds AS
SELECT * FROM legal_holds
WHERE (expires_at IS NULL OR expires_at > NOW());

-- Create view for pending deletions
CREATE OR REPLACE VIEW pending_deletions AS
SELECT dr.id, dr.user_id, dr.requested_at, dr.region,
       COUNT(ds.id) FILTER (WHERE ds.status = 'pending') as pending_scopes
FROM dsr_requests dr
LEFT JOIN dsr_scopes ds ON dr.id = ds.dsr_request_id
WHERE dr.type = 'delete' AND dr.status = 'processing'
GROUP BY dr.id, dr.user_id, dr.requested_at, dr.region;
