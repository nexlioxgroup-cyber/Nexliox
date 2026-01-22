-- Migration: Add DSR (Data Subject Rights) compliance tables
-- Date: 2023-01-07
-- Author: Nexliox Engineering

-- Create dsr_export_requests table
CREATE TABLE dsr_export_requests (
    id VARCHAR(255) PRIMARY KEY,
    user_id UUID NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'pending',
    file_path TEXT,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create dsr_deletion_requests table
CREATE TABLE dsr_deletion_requests (
    id VARCHAR(255) PRIMARY KEY,
    user_id UUID NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'pending',
    deleted_data JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create dsr_anonymization_requests table
CREATE TABLE dsr_anonymization_requests (
    id VARCHAR(255) PRIMARY KEY,
    user_id UUID NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'pending',
    anonymized_fields JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for dsr_export_requests table
CREATE INDEX idx_dsr_export_requests_user_id ON dsr_export_requests(user_id);
CREATE INDEX idx_dsr_export_requests_status ON dsr_export_requests(status);
CREATE INDEX idx_dsr_export_requests_expires_at ON dsr_export_requests(expires_at);

-- Create indexes for dsr_deletion_requests table
CREATE INDEX idx_dsr_deletion_requests_user_id ON dsr_deletion_requests(user_id);
CREATE INDEX idx_dsr_deletion_requests_status ON dsr_deletion_requests(status);

-- Create indexes for dsr_anonymization_requests table
CREATE INDEX idx_dsr_anonymization_requests_user_id ON dsr_anonymization_requests(user_id);
CREATE INDEX idx_dsr_anonymization_requests_status ON dsr_anonymization_requests(status);

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers to automatically update updated_at
CREATE TRIGGER update_dsr_export_requests_updated_at BEFORE UPDATE ON dsr_export_requests
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_dsr_deletion_requests_updated_at BEFORE UPDATE ON dsr_deletion_requests
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_dsr_anonymization_requests_updated_at BEFORE UPDATE ON dsr_anonymization_requests
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();