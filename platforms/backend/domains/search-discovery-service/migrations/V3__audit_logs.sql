-- Audit logs table for comprehensive audit trail with 90+ day retention
CREATE TABLE IF NOT EXISTS audit_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    timestamp TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    user_id VARCHAR(255),
    tenant_id VARCHAR(255),
    service VARCHAR(100) NOT NULL,
    action VARCHAR(100) NOT NULL,
    resource_type VARCHAR(100) NOT NULL,
    resource_id VARCHAR(255),
    ip_address INET,
    user_agent TEXT,
    metadata JSONB,
    severity VARCHAR(10) NOT NULL CHECK (severity IN ('INFO', 'WARN', 'ERROR'))
);

-- Indexes for efficient querying
CREATE INDEX IF NOT EXISTS idx_audit_logs_user_id ON audit_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_audit_logs_action ON audit_logs(action);
CREATE INDEX IF NOT EXISTS idx_audit_logs_resource_type ON audit_logs(resource_type);
CREATE INDEX IF NOT EXISTS idx_audit_logs_service ON audit_logs(service);
CREATE INDEX IF NOT EXISTS idx_audit_logs_timestamp ON audit_logs(timestamp);
CREATE INDEX IF NOT EXISTS idx_audit_logs_severity ON audit_logs(severity);

-- Comments for documentation
COMMENT ON TABLE audit_logs IS 'Audit logs for tracking all significant actions in the system';
COMMENT ON COLUMN audit_logs.id IS 'Unique identifier for the audit log entry';
COMMENT ON COLUMN audit_logs.timestamp IS 'Timestamp when the action occurred';
COMMENT ON COLUMN audit_logs.user_id IS 'User ID who performed the action (if applicable)';
COMMENT ON COLUMN audit_logs.tenant_id IS 'Tenant ID for multi-tenancy support (if applicable)';
COMMENT ON COLUMN audit_logs.service IS 'Service that generated the audit log';
COMMENT ON COLUMN audit_logs.action IS 'Action that was performed';
COMMENT ON COLUMN audit_logs.resource_type IS 'Type of resource that was affected';
COMMENT ON COLUMN audit_logs.resource_id IS 'ID of the specific resource that was affected';
COMMENT ON COLUMN audit_logs.ip_address IS 'IP address of the client (if available)';
COMMENT ON COLUMN audit_logs.user_agent IS 'User agent of the client (if available)';
COMMENT ON COLUMN audit_logs.metadata IS 'Additional structured data about the action';
COMMENT ON COLUMN audit_logs.severity IS 'Severity level of the action';