-- V7: Add WebAuthn and Biometric Authentication Tables

-- Create webauthn_credentials table for FIDO2/WebAuthn support
CREATE TABLE IF NOT EXISTS webauthn_credentials (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    public_key TEXT NOT NULL,
    counter INTEGER NOT NULL DEFAULT 0,
    credential_id BYTEA NOT NULL UNIQUE,
    transports JSONB DEFAULT '[]'::jsonb,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    last_used_at TIMESTAMP WITH TIME ZONE,
    aaguid VARCHAR(36),
    user_agent TEXT,
    
    CONSTRAINT fk_webauthn_user FOREIGN KEY (user_id)
        REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT chk_counter_positive CHECK (counter >= 0)
);

-- Create indexes for webauthn_credentials
CREATE INDEX idx_webauthn_user_id ON webauthn_credentials(user_id);
CREATE UNIQUE INDEX idx_webauthn_credential_id ON webauthn_credentials(credential_id);
CREATE INDEX idx_webauthn_created_at ON webauthn_credentials(created_at);

-- Create biometric_devices table for biometric authentication
CREATE TABLE IF NOT EXISTS biometric_devices (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    device_name VARCHAR(255) NOT NULL,
    device_type VARCHAR(20) NOT NULL CHECK (device_type IN ('fingerprint', 'face', 'iris', 'voice', 'unknown')),
    platform VARCHAR(20) NOT NULL CHECK (platform IN ('ios', 'android', 'windows', 'macos', 'linux')),
    credential_id UUID NOT NULL,
    public_key TEXT NOT NULL,
    enrolled_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    last_used_at TIMESTAMP WITH TIME ZONE,
    is_active BOOLEAN NOT NULL DEFAULT true,
    trust_score DECIMAL(3,2) NOT NULL DEFAULT 0.50 CHECK (trust_score >= 0.0 AND trust_score <= 1.0),
    
    CONSTRAINT fk_biometric_user FOREIGN KEY (user_id)
        REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_biometric_credential FOREIGN KEY (credential_id)
        REFERENCES webauthn_credentials(id) ON DELETE CASCADE
);

-- Create indexes for biometric_devices
CREATE INDEX idx_biometric_user_id ON biometric_devices(user_id);
CREATE INDEX idx_biometric_credential_id ON biometric_devices(credential_id);
CREATE INDEX idx_biometric_user_active ON biometric_devices(user_id, is_active);
CREATE INDEX idx_biometric_trust_score ON biometric_devices(trust_score) WHERE is_active = true;

-- Create biometric_auth_attempts table for tracking authentication attempts
CREATE TABLE IF NOT EXISTS biometric_auth_attempts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    device_id UUID NOT NULL,
    success BOOLEAN NOT NULL,
    attempted_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    ip_address INET,
    user_agent TEXT,
    failure_reason TEXT,
    
    CONSTRAINT fk_biometric_attempt_user FOREIGN KEY (user_id)
        REFERENCES users(id) ON DELETE CASCADE,
    CONSTRAINT fk_biometric_attempt_device FOREIGN KEY (device_id)
        REFERENCES biometric_devices(id) ON DELETE CASCADE
);

-- Create indexes for biometric_auth_attempts
CREATE INDEX idx_biometric_attempts_user_id ON biometric_auth_attempts(user_id);
CREATE INDEX idx_biometric_attempts_device_id ON biometric_auth_attempts(device_id);
CREATE INDEX idx_biometric_attempts_attempted_at ON biometric_auth_attempts(attempted_at);
CREATE INDEX idx_biometric_attempts_success ON biometric_auth_attempts(success, attempted_at);

-- Create webauthn_challenges table for storing temporary challenges
CREATE TABLE IF NOT EXISTS webauthn_challenges (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    challenge VARCHAR(255) NOT NULL UNIQUE,
    challenge_type VARCHAR(20) NOT NULL CHECK (challenge_type IN ('registration', 'authentication')),
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    used BOOLEAN NOT NULL DEFAULT false,
    
    CONSTRAINT fk_webauthn_challenge_user FOREIGN KEY (user_id)
        REFERENCES users(id) ON DELETE CASCADE
);

-- Create indexes for webauthn_challenges
CREATE INDEX idx_webauthn_challenges_user_id ON webauthn_challenges(user_id);
CREATE INDEX idx_webauthn_challenges_challenge ON webauthn_challenges(challenge);
CREATE INDEX idx_webauthn_challenges_expires_at ON webauthn_challenges(expires_at);

-- Create function to clean expired challenges
CREATE OR REPLACE FUNCTION clean_expired_webauthn_challenges()
RETURNS void AS $$
BEGIN
    DELETE FROM webauthn_challenges
    WHERE expires_at < CURRENT_TIMESTAMP;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to update last_used_at on successful biometric auth
CREATE OR REPLACE FUNCTION update_biometric_last_used()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.success = true THEN
        UPDATE biometric_devices
        SET last_used_at = NEW.attempted_at
        WHERE id = NEW.device_id;
        
        UPDATE webauthn_credentials
        SET last_used_at = NEW.attempted_at
        WHERE id = (SELECT credential_id FROM biometric_devices WHERE id = NEW.device_id);
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_biometric_last_used
    AFTER INSERT ON biometric_auth_attempts
    FOR EACH ROW
    EXECUTE FUNCTION update_biometric_last_used();

-- Add comments for documentation
COMMENT ON TABLE webauthn_credentials IS 'Stores FIDO2/WebAuthn credentials for passwordless authentication';
COMMENT ON TABLE biometric_devices IS 'Stores biometric device registrations and trust scores';
COMMENT ON TABLE biometric_auth_attempts IS 'Audit log for biometric authentication attempts';
COMMENT ON TABLE webauthn_challenges IS 'Temporary storage for WebAuthn challenges during registration/authentication';

COMMENT ON COLUMN biometric_devices.trust_score IS 'Dynamic trust score (0.0-1.0) based on authentication history';
COMMENT ON COLUMN biometric_devices.is_active IS 'Whether the device is currently active for authentication';
COMMENT ON COLUMN webauthn_credentials.counter IS 'Signature counter for replay attack protection';
