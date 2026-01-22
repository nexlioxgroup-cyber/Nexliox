-- Migration: Add creator opt-in functionality to ad placements
-- Date: 2023-01-03
-- Author: Nexliox Engineering

-- Add columns for creator opt-in functionality
ALTER TABLE ad_placements 
ADD COLUMN creator_id UUID REFERENCES users(id),
ADD COLUMN is_opt_in_required BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN revenue_split DECIMAL(5, 2) CHECK (revenue_split >= 0 AND revenue_split <= 100);

-- Create index for creator_id
CREATE INDEX idx_ad_placements_creator_id ON ad_placements(creator_id);

-- Create index for is_opt_in_required
CREATE INDEX idx_ad_placements_is_opt_in_required ON ad_placements(is_opt_in_required);