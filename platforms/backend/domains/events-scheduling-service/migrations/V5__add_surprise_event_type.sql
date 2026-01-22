-- Migration: Add surprise event type to events table
-- Date: 2025-12-31
-- Author: AI Assistant

-- Update the check constraint for event_type to include 'surprise'
ALTER TABLE events DROP CONSTRAINT IF EXISTS events_event_type_check;
ALTER TABLE events ADD CONSTRAINT events_event_type_check CHECK (event_type IN ('public', 'private', 'community', 'surprise'));

-- Update comments for documentation
COMMENT ON COLUMN events.event_type IS 'Type of event (public, private, community, surprise)';