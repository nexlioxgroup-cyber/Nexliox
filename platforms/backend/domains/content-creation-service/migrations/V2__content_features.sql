-- Add content-related tables for content-creation-service

-- Contents table
CREATE TABLE contents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    author_id UUID NOT NULL,
    author_persona_id UUID,
    type VARCHAR(20) NOT NULL CHECK (type IN ('text', 'image', 'video', 'interactive', 'story', 'reel')),
    title VARCHAR(255),
    content TEXT NOT NULL,
    media_urls TEXT[],
    is_collaborative BOOLEAN NOT NULL DEFAULT FALSE,
    collaborators UUID[],
    expiry TIMESTAMP WITH TIME ZONE,
    view_once BOOLEAN NOT NULL DEFAULT FALSE,
    allow_download BOOLEAN NOT NULL DEFAULT TRUE,
    watermark BOOLEAN NOT NULL DEFAULT FALSE,
    privacy VARCHAR(20) NOT NULL DEFAULT 'public' CHECK (privacy IN ('public', 'friends', 'persona_only', 'private')),
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- Indexes for contents
CREATE INDEX idx_contents_author_id ON contents(author_id);
CREATE INDEX idx_contents_author_persona_id ON contents(author_persona_id);
CREATE INDEX idx_contents_type ON contents(type);
CREATE INDEX idx_contents_expiry ON contents(expiry);
CREATE INDEX idx_contents_created_at ON contents(created_at);
CREATE INDEX idx_contents_is_collaborative ON contents(is_collaborative);

-- Collaborative contents table
CREATE TABLE collaborative_contents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    base_content_id UUID NOT NULL REFERENCES contents(id) ON DELETE CASCADE,
    contributors UUID[] NOT NULL,
    version_history JSONB NOT NULL,
    current_version INTEGER NOT NULL,
    conflict_resolution JSONB NOT NULL,
    last_modified_by UUID NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- Indexes for collaborative contents
CREATE INDEX idx_collaborative_contents_base_content_id ON collaborative_contents(base_content_id);
CREATE INDEX idx_collaborative_contents_last_modified_by ON collaborative_contents(last_modified_by);

-- Interactive stories table
CREATE TABLE interactive_stories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(255) NOT NULL,
    author_id UUID NOT NULL,
    author_persona_id UUID,
    chapters UUID[], -- Array of content IDs
    contributors UUID[],
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- Indexes for interactive stories
CREATE INDEX idx_stories_author_id ON interactive_stories(author_id);
CREATE INDEX idx_stories_author_persona_id ON interactive_stories(author_persona_id);
CREATE INDEX idx_stories_is_active ON interactive_stories(is_active);

-- Story chapters table
CREATE TABLE story_chapters (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    story_id UUID NOT NULL REFERENCES interactive_stories(id) ON DELETE CASCADE,
    content_id UUID NOT NULL REFERENCES contents(id),
    author_id UUID NOT NULL,
    author_persona_id UUID,
    sequence INTEGER NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- Indexes for story chapters
CREATE INDEX idx_story_chapters_story_id ON story_chapters(story_id);
CREATE INDEX idx_story_chapters_content_id ON story_chapters(content_id);
CREATE INDEX idx_story_chapters_sequence ON story_chapters(sequence);

-- Collaborative boards table
CREATE TABLE collaborative_boards (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(255) NOT NULL,
    type VARCHAR(20) NOT NULL CHECK (type IN ('playlist', 'moodboard', 'ideaboard')),
    owner_id UUID NOT NULL,
    owner_persona_id UUID,
    collaborators UUID[],
    items JSONB NOT NULL, -- Array of items with content references
    privacy VARCHAR(20) NOT NULL DEFAULT 'public' CHECK (privacy IN ('public', 'friends', 'persona_only', 'private')),
    is_archived BOOLEAN NOT NULL DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- Indexes for collaborative boards
CREATE INDEX idx_boards_owner_id ON collaborative_boards(owner_id);
CREATE INDEX idx_boards_type ON collaborative_boards(type);
CREATE INDEX idx_boards_is_archived ON collaborative_boards(is_archived);

-- Content views tracking table (for view-once functionality)
CREATE TABLE content_views (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    content_id UUID NOT NULL REFERENCES contents(id) ON DELETE CASCADE,
    viewer_id UUID NOT NULL,
    viewed BOOLEAN NOT NULL DEFAULT FALSE,
    viewed_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- Indexes for content views
CREATE INDEX idx_content_views_content_id ON content_views(content_id);
CREATE INDEX idx_content_views_viewer_id ON content_views(viewer_id);
CREATE INDEX idx_content_views_viewed ON content_views(viewed);