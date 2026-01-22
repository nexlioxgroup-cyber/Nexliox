-- Community & Live Service Initial Migration

-- Communities table
CREATE TABLE IF NOT EXISTS communities (
    id UUID PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    type VARCHAR(20) NOT NULL CHECK (type IN ('public', 'private', 'premium')),
    join_fee DECIMAL(10, 2) DEFAULT 0,
    currency VARCHAR(3) DEFAULT 'USD',
    status VARCHAR(20) NOT NULL CHECK (status IN ('active', 'inactive', 'archived')),
    owner_id UUID NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP NULL
);

-- Indexes for communities
CREATE INDEX IF NOT EXISTS idx_communities_owner_id ON communities(owner_id);
CREATE INDEX IF NOT EXISTS idx_communities_type ON communities(type);
CREATE INDEX IF NOT EXISTS idx_communities_status ON communities(status);
CREATE INDEX IF NOT EXISTS idx_communities_name ON communities(name);
CREATE INDEX IF NOT EXISTS idx_communities_created_at ON communities(created_at);

-- Community members table
CREATE TABLE IF NOT EXISTS community_members (
    id UUID PRIMARY KEY,
    community_id UUID NOT NULL REFERENCES communities(id),
    user_id UUID NOT NULL,
    role VARCHAR(20) NOT NULL CHECK (role IN ('member', 'moderator', 'admin')),
    joined_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    left_at TIMESTAMP NULL,
    expires_at TIMESTAMP NULL
);

-- Indexes for community members
CREATE INDEX IF NOT EXISTS idx_community_members_community_id ON community_members(community_id);
CREATE INDEX IF NOT EXISTS idx_community_members_user_id ON community_members(user_id);
CREATE INDEX IF NOT EXISTS idx_community_members_role ON community_members(role);
CREATE INDEX IF NOT EXISTS idx_community_members_joined_at ON community_members(joined_at);

-- Community transactions table
CREATE TABLE IF NOT EXISTS community_transactions (
    id UUID PRIMARY KEY,
    community_id UUID NOT NULL REFERENCES communities(id),
    user_id UUID NOT NULL,
    amount DECIMAL(10, 2) NOT NULL,
    platform_cut DECIMAL(10, 2) NOT NULL,
    status VARCHAR(20) NOT NULL CHECK (status IN ('pending', 'completed', 'failed', 'refunded')),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for community transactions
CREATE INDEX IF NOT EXISTS idx_community_transactions_community_id ON community_transactions(community_id);
CREATE INDEX IF NOT EXISTS idx_community_transactions_user_id ON community_transactions(user_id);
CREATE INDEX IF NOT EXISTS idx_community_transactions_status ON community_transactions(status);
CREATE INDEX IF NOT EXISTS idx_community_transactions_created_at ON community_transactions(created_at);

-- Live sessions table
CREATE TABLE IF NOT EXISTS live_sessions (
    id UUID PRIMARY KEY,
    community_id UUID NOT NULL REFERENCES communities(id),
    state VARCHAR(20) NOT NULL CHECK (state IN ('scheduled', 'started', 'ended', 'archived')),
    recording_ref VARCHAR(255),
    started_at TIMESTAMP,
    ended_at TIMESTAMP,
    duration_seconds INTEGER, -- Duration in seconds
    auto_refunded BOOLEAN DEFAULT FALSE, -- Whether the session was auto-refunded
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for live sessions
CREATE INDEX IF NOT EXISTS idx_live_sessions_community_id ON live_sessions(community_id);
CREATE INDEX IF NOT EXISTS idx_live_sessions_state ON live_sessions(state);
CREATE INDEX IF NOT EXISTS idx_live_sessions_started_at ON live_sessions(started_at);
CREATE INDEX IF NOT EXISTS idx_live_sessions_ended_at ON live_sessions(ended_at);
CREATE INDEX IF NOT EXISTS idx_live_sessions_auto_refunded ON live_sessions(auto_refunded);

-- Live chat table
CREATE TABLE IF NOT EXISTS live_chat (
    id UUID PRIMARY KEY,
    session_id UUID NOT NULL REFERENCES live_sessions(id),
    user_id UUID NOT NULL,
    message TEXT NOT NULL,
    moderation_flag BOOLEAN DEFAULT FALSE,
    timestamp TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for live chat
CREATE INDEX IF NOT EXISTS idx_live_chat_session_id ON live_chat(session_id);
CREATE INDEX IF NOT EXISTS idx_live_chat_user_id ON live_chat(user_id);
CREATE INDEX IF NOT EXISTS idx_live_chat_timestamp ON live_chat(timestamp);
CREATE INDEX IF NOT EXISTS idx_live_chat_moderation_flag ON live_chat(moderation_flag);