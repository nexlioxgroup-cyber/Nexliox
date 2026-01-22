-- Add creator_tier column to stories table
ALTER TABLE stories ADD COLUMN creator_tier VARCHAR(20) NOT NULL DEFAULT 'standard';

-- Create table for blocked stories
CREATE TABLE blocked_stories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    story_id UUID NOT NULL REFERENCES stories(id) ON DELETE CASCADE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    UNIQUE(user_id, story_id)
);

-- Create indexes for blocked_stories
CREATE INDEX idx_blocked_stories_user_id ON blocked_stories(user_id);
CREATE INDEX idx_blocked_stories_story_id ON blocked_stories(story_id);
CREATE INDEX idx_blocked_stories_created_at ON blocked_stories(created_at);