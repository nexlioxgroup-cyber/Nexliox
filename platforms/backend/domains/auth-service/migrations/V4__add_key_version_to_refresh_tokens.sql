-- Add key_version column to refresh_tokens table
ALTER TABLE refresh_tokens ADD COLUMN key_version VARCHAR(32) DEFAULT 'v1';

-- Add index for key_version column for faster queries
CREATE INDEX idx_refresh_tokens_key_version ON refresh_tokens(key_version);