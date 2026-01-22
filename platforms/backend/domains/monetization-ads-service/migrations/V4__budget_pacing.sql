-- Migration: Add budget pacing functionality to campaigns
-- Date: 2023-01-04
-- Author: Nexliox Engineering

-- Add column for pacing strategy
ALTER TABLE campaigns 
ADD COLUMN pacing_strategy VARCHAR(20) NOT NULL DEFAULT 'evenly';

-- Create index for pacing strategy
CREATE INDEX idx_campaigns_pacing_strategy ON campaigns(pacing_strategy);

-- Update existing campaigns to have a pacing strategy
UPDATE campaigns SET pacing_strategy = 'evenly' WHERE pacing_strategy IS NULL;