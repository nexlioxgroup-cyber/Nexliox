-- Migration: Add persona management functionality
-- Date: 2026-01-02
-- Author: AI Assistant

-- Create persona_types enum
CREATE TYPE persona_type AS ENUM ('public', 'close_circle', 'anonymous', 'default');

-- Create personas table
CREATE TABLE personas (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    name VARCHAR(100) NOT NULL,
    handle VARCHAR(30) NOT NULL, -- Each persona can have its own handle
    type persona_type NOT NULL DEFAULT 'default',
    is_default BOOLEAN NOT NULL DEFAULT FALSE,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    privacy_settings JSONB NOT NULL DEFAULT '{}',
    feed_settings JSONB NOT NULL DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(user_id, handle) -- Ensure unique handles per user
);

-- Create indexes for personas table
CREATE INDEX idx_personas_user_id ON personas(user_id);
CREATE INDEX idx_personas_type ON personas(type);
CREATE INDEX idx_personas_is_default ON personas(is_default);
CREATE INDEX idx_personas_is_active ON personas(is_active);

-- Create persona_privacy_settings table for more granular privacy controls per persona
CREATE TABLE persona_privacy_settings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    persona_id UUID NOT NULL REFERENCES personas(id) ON DELETE CASCADE,
    setting_name VARCHAR(100) NOT NULL,
    setting_value JSONB NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(persona_id, setting_name)
);

-- Create indexes for persona_privacy_settings table
CREATE INDEX idx_persona_privacy_settings_persona_id ON persona_privacy_settings(persona_id);
CREATE INDEX idx_persona_privacy_settings_setting_name ON persona_privacy_settings(setting_name);

-- Create persona_feeds table to support separate feeds per persona
CREATE TABLE persona_feeds (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    persona_id UUID NOT NULL REFERENCES personas(id) ON DELETE CASCADE,
    content_id UUID NOT NULL, -- Reference to content from any service
    content_type VARCHAR(50) NOT NULL, -- e.g., 'post', 'comment', 'reaction'
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for persona_feeds table
CREATE INDEX idx_persona_feeds_persona_id ON persona_feeds(persona_id);
CREATE INDEX idx_persona_feeds_content_id ON persona_feeds(content_id);
CREATE INDEX idx_persona_feeds_content_type ON persona_feeds(content_type);
CREATE INDEX idx_persona_feeds_created_at ON persona_feeds(created_at);

-- Create persona_content_isolation table to track content created under each persona
CREATE TABLE persona_content_isolation (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    persona_id UUID NOT NULL REFERENCES personas(id) ON DELETE CASCADE,
    content_id UUID NOT NULL, -- Reference to content from any service
    content_type VARCHAR(50) NOT NULL, -- e.g., 'post', 'comment', 'reaction'
    service_name VARCHAR(50) NOT NULL, -- e.g., 'content-service', 'social-service'
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for persona_content_isolation table
CREATE INDEX idx_persona_content_isolation_persona_id ON persona_content_isolation(persona_id);
CREATE INDEX idx_persona_content_isolation_content_id ON persona_content_isolation(content_id);
CREATE INDEX idx_persona_content_isolation_content_type ON persona_content_isolation(content_type);
CREATE INDEX idx_persona_content_isolation_service_name ON persona_content_isolation(service_name);

-- Create persona_invisible_mode table to track invisible profile mode per persona
CREATE TABLE persona_invisible_mode (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    persona_id UUID NOT NULL REFERENCES personas(id) ON DELETE CASCADE,
    is_enabled BOOLEAN NOT NULL DEFAULT FALSE,
    enabled_at TIMESTAMP WITH TIME ZONE,
    disabled_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for persona_invisible_mode table
CREATE INDEX idx_persona_invisible_mode_persona_id ON persona_invisible_mode(persona_id);
CREATE INDEX idx_persona_invisible_mode_is_enabled ON persona_invisible_mode(is_enabled);

-- Create persona_permissions table to track permissions per persona
CREATE TABLE persona_permissions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    persona_id UUID NOT NULL REFERENCES personas(id) ON DELETE CASCADE,
    permission_name VARCHAR(100) NOT NULL,
    is_granted BOOLEAN NOT NULL DEFAULT FALSE,
    granted_at TIMESTAMP WITH TIME ZONE,
    revoked_at TIMESTAMP WITH TIME ZONE,
    last_accessed_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(persona_id, permission_name)
);

-- Create indexes for persona_permissions table
CREATE INDEX idx_persona_permissions_persona_id ON persona_permissions(persona_id);
CREATE INDEX idx_persona_permissions_permission_name ON persona_permissions(permission_name);
CREATE INDEX idx_persona_permissions_is_granted ON persona_permissions(is_granted);

-- Create persona_permission_enforcement_log table to track immediate enforcement of permission revocations
CREATE TABLE persona_permission_enforcement_log (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    persona_id UUID NOT NULL,
    permission_name VARCHAR(100) NOT NULL,
    action_taken VARCHAR(100) NOT NULL, -- e.g., 'data_collection_stopped', 'access_denied'
    reason TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for persona_permission_enforcement_log table
CREATE INDEX idx_persona_permission_enforcement_persona_id ON persona_permission_enforcement_log(persona_id);
CREATE INDEX idx_persona_permission_enforcement_permission_name ON persona_permission_enforcement_log(permission_name);
CREATE INDEX idx_persona_permission_enforcement_action_taken ON persona_permission_enforcement_log(action_taken);
CREATE INDEX idx_persona_permission_enforcement_created_at ON persona_permission_enforcement_log(created_at);

-- Create trigger to automatically update updated_at for personas table
CREATE TRIGGER update_personas_updated_at BEFORE UPDATE ON personas
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Create trigger to automatically update updated_at for persona_privacy_settings table
CREATE TRIGGER update_persona_privacy_settings_updated_at BEFORE UPDATE ON persona_privacy_settings
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Create trigger to automatically update updated_at for persona_invisible_mode table
CREATE TRIGGER update_persona_invisible_mode_updated_at BEFORE UPDATE ON persona_invisible_mode
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Create trigger to automatically update updated_at for persona_permissions table
CREATE TRIGGER update_persona_permissions_updated_at BEFORE UPDATE ON persona_permissions
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Update existing profiles table to support persona association
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS persona_id UUID;
CREATE INDEX IF NOT EXISTS idx_profiles_persona_id ON profiles(persona_id);

-- Add foreign key constraint for persona_id in profiles table
DO $$ 
BEGIN
    IF NOT EXISTS (SELECT 1 FROM information_schema.table_constraints 
                   WHERE constraint_name = 'fk_profiles_persona_id' 
                   AND table_name = 'profiles') THEN
        ALTER TABLE profiles ADD CONSTRAINT fk_profiles_persona_id 
        FOREIGN KEY (persona_id) REFERENCES personas(id) ON DELETE SET NULL;
    END IF;
END $$;

-- Create function to enforce immediate permission revocation
CREATE OR REPLACE FUNCTION enforce_permission_revocation()
RETURNS TRIGGER AS $$
BEGIN
    -- Log the enforcement action
    INSERT INTO persona_permission_enforcement_log (
        persona_id,
        permission_name,
        action_taken,
        reason
    ) VALUES (
        NEW.persona_id,
        NEW.permission_name,
        CASE 
            WHEN NEW.is_granted = FALSE AND OLD.is_granted = TRUE THEN 'permission_revoked_immediate_enforcement'
            ELSE 'permission_updated'
        END,
        CASE 
            WHEN NEW.is_granted = FALSE AND OLD.is_granted = TRUE THEN 'Permission revoked, immediate enforcement required'
            ELSE 'Permission updated'
        END
    );

    -- Return the new row
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create trigger to enforce immediate permission revocation
CREATE TRIGGER trigger_enforce_permission_revocation
    AFTER UPDATE ON persona_permissions
    FOR EACH ROW
    WHEN (OLD.is_granted IS DISTINCT FROM NEW.is_granted)
    EXECUTE FUNCTION enforce_permission_revocation();