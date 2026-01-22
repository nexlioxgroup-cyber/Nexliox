-- Post flairs and automoderator tables

-- Post flairs table
CREATE TABLE IF NOT EXISTS post_flairs (
    id UUID PRIMARY KEY,
    community_id UUID NOT NULL REFERENCES communities(id),
    name VARCHAR(100) NOT NULL,
    color VARCHAR(7) NOT NULL, -- Hex color code
    icon VARCHAR(50), -- Icon identifier
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for post flairs
CREATE INDEX IF NOT EXISTS idx_post_flairs_community_id ON post_flairs(community_id);
CREATE INDEX IF NOT EXISTS idx_post_flairs_name ON post_flairs(name);

-- Posts table (for exclusive content with flairs)
CREATE TABLE IF NOT EXISTS posts (
    id UUID PRIMARY KEY,
    community_id UUID NOT NULL REFERENCES communities(id),
    user_id UUID NOT NULL,
    title VARCHAR(255) NOT NULL,
    content TEXT NOT NULL,
    content_type VARCHAR(20) NOT NULL CHECK (content_type IN ('text', 'image', 'video')),
    flair_id UUID REFERENCES post_flairs(id),
    is_exclusive BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for posts
CREATE INDEX IF NOT EXISTS idx_posts_community_id ON posts(community_id);
CREATE INDEX IF NOT EXISTS idx_posts_user_id ON posts(user_id);
CREATE INDEX IF NOT EXISTS idx_posts_flair_id ON posts(flair_id);
CREATE INDEX IF NOT EXISTS idx_posts_is_exclusive ON posts(is_exclusive);
CREATE INDEX IF NOT EXISTS idx_posts_created_at ON posts(created_at);

-- Automoderator rules table
CREATE TABLE IF NOT EXISTS automoderator_rules (
    id UUID PRIMARY KEY,
    community_id UUID NOT NULL REFERENCES communities(id),
    pattern TEXT NOT NULL,
    action VARCHAR(20) NOT NULL CHECK (action IN ('flag', 'remove', 'ban')),
    severity INTEGER NOT NULL CHECK (severity >= 1 AND severity <= 10),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for automoderator rules
CREATE INDEX IF NOT EXISTS idx_automoderator_rules_community_id ON automoderator_rules(community_id);
CREATE INDEX IF NOT EXISTS idx_automoderator_rules_action ON automoderator_rules(action);
CREATE INDEX IF NOT EXISTS idx_automoderator_rules_severity ON automoderator_rules(severity);
CREATE INDEX IF NOT EXISTS idx_automoderator_rules_is_active ON automoderator_rules(is_active);