-- Add columns for new story features (FR-C3, FR-C4, FR-CF4, FR-PIN1, FR-PIX1)
ALTER TABLE stories ADD COLUMN mode VARCHAR(20);
ALTER TABLE stories ADD COLUMN view_once BOOLEAN DEFAULT FALSE;
ALTER TABLE stories ADD COLUMN view_count INTEGER DEFAULT 0;
ALTER TABLE stories ADD COLUMN is_evolving BOOLEAN DEFAULT FALSE;
ALTER TABLE stories ADD COLUMN parent_story_id UUID;
ALTER TABLE stories ADD COLUMN is_status_update BOOLEAN DEFAULT FALSE;
ALTER TABLE stories ADD COLUMN status_update_type VARCHAR(50);
ALTER TABLE stories ADD COLUMN story_format VARCHAR(50);
ALTER TABLE stories ADD COLUMN story_effects JSONB;
ALTER TABLE stories ADD COLUMN is_archived BOOLEAN DEFAULT FALSE;

-- Create indexes for new columns
CREATE INDEX idx_stories_mode ON stories(mode);
CREATE INDEX idx_stories_view_once ON stories(view_once);
CREATE INDEX idx_stories_view_count ON stories(view_count);
CREATE INDEX idx_stories_is_evolving ON stories(is_evolving);
CREATE INDEX idx_stories_parent_story_id ON stories(parent_story_id);
CREATE INDEX idx_stories_is_status_update ON stories(is_status_update);
CREATE INDEX idx_stories_status_update_type ON stories(status_update_type);
CREATE INDEX idx_stories_story_format ON stories(story_format);
CREATE INDEX idx_stories_is_archived ON stories(is_archived);

-- Add foreign key constraint for parent_story_id
ALTER TABLE stories ADD CONSTRAINT fk_stories_parent_story_id FOREIGN KEY (parent_story_id) REFERENCES stories(id) ON DELETE SET NULL;