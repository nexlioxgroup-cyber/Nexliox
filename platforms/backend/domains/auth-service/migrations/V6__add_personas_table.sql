-- Migration: Add personas table for multiple identity support
-- Date: 2023-01-06
-- Author: Nexliox Engineering

-- Create personas table
CREATE TABLE personas (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name VARCHAR(100) NOT NULL,
    handle VARCHAR(100) UNIQUE NOT NULL, -- Unique across all personas
    avatar TEXT,
    bio TEXT,
    type VARCHAR(20) NOT NULL, -- public, close_circle, anonymous, custom
    visibility VARCHAR(20) NOT NULL, -- public, friends_only, invite_only, hidden
    surfaces JSONB NOT NULL DEFAULT '["shell", "quickcast"]', -- Content surfaces where persona can appear
    privacy_settings JSONB NOT NULL DEFAULT '{}', -- Persona-specific privacy settings
    is_active BOOLEAN DEFAULT FALSE, -- Whether this is the currently active persona
    feed_preferences JSONB, -- Persona-specific feed preferences
    allowed_surfaces JSONB, -- Additional surface permissions
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE
);

-- Create indexes for personas table
CREATE INDEX idx_personas_user_id ON personas(user_id);
CREATE INDEX idx_personas_handle ON personas(handle);
CREATE INDEX idx_personas_type ON personas(type);
CREATE INDEX idx_personas_visibility ON personas(visibility);
CREATE INDEX idx_personas_active ON personas(user_id, is_active) WHERE is_active = TRUE;

-- Create function to update updated_at timestamp (if not already created in previous migrations)
-- This function should already exist from previous migrations, but including for completeness
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create trigger to automatically update updated_at
CREATE TRIGGER update_personas_updated_at BEFORE UPDATE ON personas
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Add max_personas column to users table if not already present
-- Note: This column should already exist based on the User model showing maxPersonas field
-- Adding constraint to ensure type values are valid
ALTER TABLE personas ADD CONSTRAINT valid_persona_type CHECK (type IN ('public', 'close_circle', 'anonymous', 'custom'));

-- Adding constraint to ensure visibility values are valid
ALTER TABLE personas ADD CONSTRAINT valid_persona_visibility CHECK (visibility IN ('public', 'friends_only', 'invite_only', 'hidden'));