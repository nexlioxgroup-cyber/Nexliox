-- Migration: Add frequency capping functionality to campaigns
-- Date: 2023-01-06
-- Author: Nexliox Engineering

-- Add columns for frequency capping functionality
ALTER TABLE campaigns 
ADD COLUMN frequency_cap INTEGER,
ADD COLUMN frequency_cap_period VARCHAR(10) CHECK (frequency_cap_period IN ('hour', 'day', 'week', 'month'));

-- Create indexes for frequency capping columns
CREATE INDEX idx_campaigns_frequency_cap ON campaigns(frequency_cap);
CREATE INDEX idx_campaigns_frequency_cap_period ON campaigns(frequency_cap_period);