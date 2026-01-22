-- Migration: Add Appeals, Help Circles, and enhanced Tickets tables

-- Create appeals table
CREATE TABLE IF NOT EXISTS appeals (
    id VARCHAR(255) PRIMARY KEY,
    user_id VARCHAR(255) NOT NULL,
    original_action_id VARCHAR(255) NOT NULL,
    appeal_type VARCHAR(50) NOT NULL,
    reason TEXT NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'pending',
    submitted_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    reviewed_at TIMESTAMP WITH TIME ZONE,
    reviewed_by VARCHAR(255),
    resolution_notes TEXT,
    original_decision TEXT NOT NULL,
    evidence TEXT[], -- Array of evidence file IDs or URLs
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- Create help_circles table
CREATE TABLE IF NOT EXISTS help_circles (
    id VARCHAR(255) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    owner_id VARCHAR(255) NOT NULL,
    members TEXT[], -- Array of user IDs who are members
    location GEOMETRY(POINT), -- PostGIS point for location
    radius INTEGER NOT NULL, -- Radius in meters
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- Add columns to existing tickets table
ALTER TABLE tickets 
ADD COLUMN IF NOT EXISTS appeal_id VARCHAR(255),
ADD COLUMN IF NOT EXISTS is_pro_link_ticket BOOLEAN DEFAULT FALSE,
ADD COLUMN IF NOT EXISTS location GEOMETRY(POINT);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_appeals_user_id ON appeals(user_id);
CREATE INDEX IF NOT EXISTS idx_appeals_status ON appeals(status);
CREATE INDEX IF NOT EXISTS idx_appeals_type ON appeals(appeal_type);
CREATE INDEX IF NOT EXISTS idx_appeals_original_action_id ON appeals(original_action_id);

CREATE INDEX IF NOT EXISTS idx_help_circles_owner_id ON help_circles(owner_id);
CREATE INDEX IF NOT EXISTS idx_help_circles_members ON help_circles USING GIN (members);
CREATE INDEX IF NOT EXISTS idx_help_circles_location ON help_circles USING GIST (location);

CREATE INDEX IF NOT EXISTS idx_tickets_appeal_id ON tickets(appeal_id);
CREATE INDEX IF NOT EXISTS idx_tickets_pro_link ON tickets(is_pro_link_ticket);
CREATE INDEX IF NOT EXISTS idx_tickets_location ON tickets USING GIST (location);

-- Add foreign key constraint for tickets.appeal_id if appeals table exists
DO $$ 
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'appeals') THEN
        ALTER TABLE tickets 
        ADD CONSTRAINT fk_tickets_appeal 
        FOREIGN KEY (appeal_id) REFERENCES appeals(id);
    END IF;
END $$;

-- Add foreign key constraint for appeals.reviewed_by if users table exists (assuming user-profile-service creates users table)
-- This would be handled by the cross-service integration