-- Migration: Add location coordinates to events table
-- Date: 2025-12-31
-- Author: AI Assistant

-- Add latitude and longitude columns to events table
ALTER TABLE events ADD COLUMN latitude DECIMAL(8, 6);
ALTER TABLE events ADD COLUMN longitude DECIMAL(9, 6);

-- Create index for location-based queries
CREATE INDEX idx_events_location ON events USING GIN (latitude, longitude) WHERE latitude IS NOT NULL AND longitude IS NOT NULL;

-- Update comments for documentation
COMMENT ON COLUMN events.latitude IS 'Latitude coordinate for location-based features';
COMMENT ON COLUMN events.longitude IS 'Longitude coordinate for location-based features';