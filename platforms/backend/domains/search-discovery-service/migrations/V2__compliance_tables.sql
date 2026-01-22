-- Compliance tables for GDPR/DSR requirements

-- Table for storing user data export requests
CREATE TABLE dsr_export_requests (
    id VARCHAR(255) PRIMARY KEY,
    user_id VARCHAR(255) NOT NULL,
    status VARCHAR(20) NOT NULL CHECK (status IN ('pending', 'processing', 'completed', 'failed')),
    file_path VARCHAR(500),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP,
    expires_at TIMESTAMP NOT NULL
);

-- Indexes for dsr_export_requests
CREATE INDEX idx_dsr_export_requests_user_id ON dsr_export_requests(user_id);
CREATE INDEX idx_dsr_export_requests_status ON dsr_export_requests(status);
CREATE INDEX idx_dsr_export_requests_expires_at ON dsr_export_requests(expires_at);

-- Table for storing user data deletion requests
CREATE TABLE dsr_deletion_requests (
    id VARCHAR(255) PRIMARY KEY,
    user_id VARCHAR(255) NOT NULL,
    status VARCHAR(20) NOT NULL CHECK (status IN ('pending', 'processing', 'completed', 'failed')),
    deleted_data JSONB,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP
);

-- Indexes for dsr_deletion_requests
CREATE INDEX idx_dsr_deletion_requests_user_id ON dsr_deletion_requests(user_id);
CREATE INDEX idx_dsr_deletion_requests_status ON dsr_deletion_requests(status);

-- Table for storing user data anonymization requests
CREATE TABLE dsr_anonymization_requests (
    id VARCHAR(255) PRIMARY KEY,
    user_id VARCHAR(255) NOT NULL,
    status VARCHAR(20) NOT NULL CHECK (status IN ('pending', 'processing', 'completed', 'failed')),
    anonymized_fields JSONB,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP
);

-- Indexes for dsr_anonymization_requests
CREATE INDEX idx_dsr_anonymization_requests_user_id ON dsr_anonymization_requests(user_id);
CREATE INDEX idx_dsr_anonymization_requests_status ON dsr_anonymization_requests(status);

-- Table for audit logs
CREATE TABLE audit_logs (
    id VARCHAR(255) PRIMARY KEY,
    user_id VARCHAR(255),
    action VARCHAR(100) NOT NULL,
    resource_type VARCHAR(100) NOT NULL,
    resource_id VARCHAR(255),
    details JSONB,
    ip_address VARCHAR(45),
    user_agent TEXT,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for audit_logs
CREATE INDEX idx_audit_logs_user_id ON audit_logs(user_id);
CREATE INDEX idx_audit_logs_action ON audit_logs(action);
CREATE INDEX idx_audit_logs_resource_type ON audit_logs(resource_type);
CREATE INDEX idx_audit_logs_created_at ON audit_logs(created_at);