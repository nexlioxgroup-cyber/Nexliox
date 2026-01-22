-- Migration: Add local stories table
-- Date: 2025-12-31
-- Author: AI Assistant

-- Create extension for UUID generation if not exists
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create local_stories table
CREATE TABLE local_stories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(255) NOT NULL,
    content TEXT NOT NULL,
    story_type VARCHAR(20) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'draft',
    latitude DECIMAL(8, 6),
    longitude DECIMAL(9, 6),
    location_radius_km DECIMAL(6, 2),
    tags TEXT[] DEFAULT '{}',
    author_id UUID NOT NULL,
    event_id UUID,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE
);

-- Create indexes for local_stories table
CREATE INDEX idx_local_stories_author_id ON local_stories(author_id);
CREATE INDEX idx_local_stories_status ON local_stories(status);
CREATE INDEX idx_local_stories_story_type ON local_stories(story_type);
CREATE INDEX idx_local_stories_event_id ON local_stories(event_id);
CREATE INDEX idx_local_stories_created_at ON local_stories(created_at);
CREATE INDEX idx_local_stories_deleted_at ON local_stories(deleted_at) WHERE deleted_at IS NOT NULL;

-- Create index for location-based queries
CREATE INDEX idx_local_stories_location ON local_stories USING GIN (latitude, longitude) WHERE latitude IS NOT NULL AND longitude IS NOT NULL;

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create trigger to automatically update updated_at
CREATE TRIGGER update_local_stories_updated_at BEFORE UPDATE ON local_stories
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Comments for documentation
COMMENT ON TABLE local_stories IS 'Stores local stories and trends';
COMMENT ON COLUMN local_stories.id IS 'Unique identifier for the story';
COMMENT ON COLUMN local_stories.title IS 'Title of the story';
COMMENT ON COLUMN local_stories.content IS 'Content/description of the story';
COMMENT ON COLUMN local_stories.story_type IS 'Type of story (community, trending, news, event_related)';
COMMENT ON COLUMN local_stories.status IS 'Current status of the story';
COMMENT ON COLUMN local_stories.latitude IS 'Latitude coordinate for location-based stories';
COMMENT ON COLUMN local_stories.longitude IS 'Longitude coordinate for location-based stories';
COMMENT ON COLUMN local_stories.location_radius_km IS 'Radius in kilometers for location targeting';
COMMENT ON COLUMN local_stories.tags IS 'Tags associated with the story';
COMMENT ON COLUMN local_stories.author_id IS 'Reference to the user ID of the story author';
COMMENT ON COLUMN local_stories.event_id IS 'Reference to the event ID if the story is event-related';