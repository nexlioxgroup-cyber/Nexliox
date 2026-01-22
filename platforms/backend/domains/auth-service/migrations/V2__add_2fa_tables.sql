-- Migration: Add 2FA tables for Auth Service
-- Date: 2023-01-02
-- Author: Nexliox Engineering

-- Create two_factor_auth table
CREATE TABLE two_factor_auth (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    method VARCHAR(20) NOT NULL, -- totp, sms, email, authenticator
    secret TEXT NOT NULL, -- encrypted secret for TOTP/authenticator methods
    backup_codes JSONB NOT NULL DEFAULT '[]', -- array of backup codes
    is_enabled BOOLEAN DEFAULT FALSE,
    last_used_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for two_factor_auth table
CREATE INDEX idx_two_factor_auth_user_id ON two_factor_auth(user_id);
CREATE INDEX idx_two_factor_auth_method ON two_factor_auth(method);
CREATE INDEX idx_two_factor_auth_enabled ON two_factor_auth(is_enabled);

-- Create authenticated_devices table
CREATE TABLE authenticated_devices (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    device_id VARCHAR(255) NOT NULL,
    device_name VARCHAR(255),
    last_seen_at TIMESTAMP WITH TIME ZONE,
    is_trusted BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for authenticated_devices table
CREATE INDEX idx_authenticated_devices_user_id ON authenticated_devices(user_id);
CREATE INDEX idx_authenticated_devices_device_id ON authenticated_devices(device_id);
CREATE INDEX idx_authenticated_devices_trusted ON authenticated_devices(is_trusted);

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers to automatically update updated_at
CREATE TRIGGER update_two_factor_auth_updated_at BEFORE UPDATE ON two_factor_auth
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_authenticated_devices_updated_at BEFORE UPDATE ON authenticated_devices
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();