-- HiveSphere Features: Elections, Help Circles, Rotating Interaction Modes, Seasonal Themes, Surprise Events, Community Feature Drops

-- Elections table
CREATE TABLE IF NOT EXISTS elections (
    id UUID PRIMARY KEY,
    community_id UUID NOT NULL REFERENCES communities(id),
    title VARCHAR(255) NOT NULL,
    description TEXT,
    status VARCHAR(20) NOT NULL CHECK (status IN ('draft', 'active', 'completed', 'cancelled')) DEFAULT 'draft',
    start_date TIMESTAMP NOT NULL,
    end_date TIMESTAMP NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for elections
CREATE INDEX IF NOT EXISTS idx_elections_community_id ON elections(community_id);
CREATE INDEX IF NOT EXISTS idx_elections_status ON elections(status);
CREATE INDEX IF NOT EXISTS idx_elections_start_date ON elections(start_date);
CREATE INDEX IF NOT EXISTS idx_elections_end_date ON elections(end_date);

-- Election candidates table
CREATE TABLE IF NOT EXISTS election_candidates (
    id UUID PRIMARY KEY,
    election_id UUID NOT NULL REFERENCES elections(id),
    user_id UUID NOT NULL,
    name VARCHAR(255) NOT NULL,
    description TEXT,
    vote_count INTEGER DEFAULT 0,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for election candidates
CREATE INDEX IF NOT EXISTS idx_election_candidates_election_id ON election_candidates(election_id);
CREATE INDEX IF NOT EXISTS idx_election_candidates_user_id ON election_candidates(user_id);

-- Election votes table
CREATE TABLE IF NOT EXISTS election_votes (
    id UUID PRIMARY KEY,
    election_id UUID NOT NULL REFERENCES elections(id),
    user_id UUID NOT NULL,
    candidate_id UUID NOT NULL REFERENCES election_candidates(id),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(election_id, user_id) -- Each user can vote only once per election
);

-- Indexes for election votes
CREATE INDEX IF NOT EXISTS idx_election_votes_election_id ON election_votes(election_id);
CREATE INDEX IF NOT EXISTS idx_election_votes_user_id ON election_votes(user_id);
CREATE INDEX IF NOT EXISTS idx_election_votes_candidate_id ON election_votes(candidate_id);

-- Help circles table
CREATE TABLE IF NOT EXISTS help_circles (
    id UUID PRIMARY KEY,
    community_id UUID NOT NULL REFERENCES communities(id),
    title VARCHAR(255) NOT NULL,
    description TEXT,
    location_lat DECIMAL(10, 8) NOT NULL,
    location_lon DECIMAL(11, 8) NOT NULL,
    location_address VARCHAR(500),
    radius_meters INTEGER NOT NULL CHECK (radius_meters >= 500 AND radius_meters <= 5000),
    status VARCHAR(20) NOT NULL CHECK (status IN ('active', 'fulfilled', 'cancelled')) DEFAULT 'active',
    owner_id UUID NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for help circles
CREATE INDEX IF NOT EXISTS idx_help_circles_community_id ON help_circles(community_id);
CREATE INDEX IF NOT EXISTS idx_help_circles_status ON help_circles(status);
CREATE INDEX IF NOT EXISTS idx_help_circles_location ON help_circles USING GIST (POINT(location_lat, location_lon));
CREATE INDEX IF NOT EXISTS idx_help_circles_owner_id ON help_circles(owner_id);

-- Help circle requests table
CREATE TABLE IF NOT EXISTS help_circle_requests (
    id UUID PRIMARY KEY,
    help_circle_id UUID NOT NULL REFERENCES help_circles(id),
    requester_id UUID NOT NULL,
    message TEXT NOT NULL,
    status VARCHAR(20) NOT NULL CHECK (status IN ('pending', 'accepted', 'rejected', 'completed')) DEFAULT 'pending',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for help circle requests
CREATE INDEX IF NOT EXISTS idx_help_circle_requests_help_circle_id ON help_circle_requests(help_circle_id);
CREATE INDEX IF NOT EXISTS idx_help_circle_requests_requester_id ON help_circle_requests(requester_id);
CREATE INDEX IF NOT EXISTS idx_help_circle_requests_status ON help_circle_requests(status);

-- Rotating interaction modes table
CREATE TABLE IF NOT EXISTS rotating_interaction_modes (
    id UUID PRIMARY KEY,
    community_id UUID NOT NULL REFERENCES communities(id),
    mode VARCHAR(20) NOT NULL CHECK (mode IN ('chat', 'voice', 'video', 'text-only', 'anonymous')),
    start_time TIMESTAMP NOT NULL,
    end_time TIMESTAMP NOT NULL,
    is_active BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for rotating interaction modes
CREATE INDEX IF NOT EXISTS idx_rotating_modes_community_id ON rotating_interaction_modes(community_id);
CREATE INDEX IF NOT EXISTS idx_rotating_modes_is_active ON rotating_interaction_modes(is_active);
CREATE INDEX IF NOT EXISTS idx_rotating_modes_mode ON rotating_interaction_modes(mode);

-- Seasonal themes table
CREATE TABLE IF NOT EXISTS seasonal_themes (
    id UUID PRIMARY KEY,
    community_id UUID NOT NULL REFERENCES communities(id),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    theme_config JSONB NOT NULL, -- JSON configuration for theme
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    is_active BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for seasonal themes
CREATE INDEX IF NOT EXISTS idx_seasonal_themes_community_id ON seasonal_themes(community_id);
CREATE INDEX IF NOT EXISTS idx_seasonal_themes_is_active ON seasonal_themes(is_active);
CREATE INDEX IF NOT EXISTS idx_seasonal_themes_start_date ON seasonal_themes(start_date);
CREATE INDEX IF NOT EXISTS idx_seasonal_themes_end_date ON seasonal_themes(end_date);

-- Surprise events table
CREATE TABLE IF NOT EXISTS surprise_events (
    id UUID PRIMARY KEY,
    community_id UUID NOT NULL REFERENCES communities(id),
    title VARCHAR(255) NOT NULL,
    description TEXT,
    event_type VARCHAR(30) NOT NULL CHECK (event_type IN ('flash-chat', 'flash-game', 'flash-challenge', 'flash-giveaway')),
    location_lat DECIMAL(10, 8),
    location_lon DECIMAL(11, 8),
    location_address VARCHAR(500),
    radius_meters INTEGER CHECK (radius_meters >= 500 AND radius_meters <= 5000),
    scheduled_time TIMESTAMP NOT NULL,
    duration_minutes INTEGER NOT NULL DEFAULT 60,
    status VARCHAR(20) NOT NULL CHECK (status IN ('scheduled', 'active', 'completed', 'cancelled')) DEFAULT 'scheduled',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for surprise events
CREATE INDEX IF NOT EXISTS idx_surprise_events_community_id ON surprise_events(community_id);
CREATE INDEX IF NOT EXISTS idx_surprise_events_status ON surprise_events(status);
CREATE INDEX IF NOT EXISTS idx_surprise_events_scheduled_time ON surprise_events(scheduled_time);
CREATE INDEX IF NOT EXISTS idx_surprise_events_location ON surprise_events USING GIST (POINT(location_lat, location_lon));

-- Community feature drops table
CREATE TABLE IF NOT EXISTS community_feature_drops (
    id UUID PRIMARY KEY,
    community_id UUID NOT NULL REFERENCES communities(id),
    title VARCHAR(255) NOT NULL,
    description TEXT,
    feature_id VARCHAR(255) NOT NULL, -- Unique identifier for the feature
    feature_config JSONB, -- Configuration for the feature
    status VARCHAR(20) NOT NULL CHECK (status IN ('draft', 'testing', 'released', 'cancelled')) DEFAULT 'draft',
    test_group_size INTEGER DEFAULT 0,
    test_duration_days INTEGER DEFAULT 0,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for community feature drops
CREATE INDEX IF NOT EXISTS idx_feature_drops_community_id ON community_feature_drops(community_id);
CREATE INDEX IF NOT EXISTS idx_feature_drops_status ON community_feature_drops(status);
CREATE INDEX IF NOT EXISTS idx_feature_drops_feature_id ON community_feature_drops(feature_id);

-- Community feature drop participants table
CREATE TABLE IF NOT EXISTS community_feature_drop_participants (
    id UUID PRIMARY KEY,
    feature_drop_id UUID NOT NULL REFERENCES community_feature_drops(id),
    user_id UUID NOT NULL,
    joined_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    feedback TEXT,
    rating INTEGER CHECK (rating >= 1 AND rating <= 5),
    is_active BOOLEAN DEFAULT TRUE,
    UNIQUE(feature_drop_id, user_id) -- Each user can participate in a feature drop only once
);

-- Indexes for community feature drop participants
CREATE INDEX IF NOT EXISTS idx_feature_drop_participants_feature_drop_id ON community_feature_drop_participants(feature_drop_id);
CREATE INDEX IF NOT EXISTS idx_feature_drop_participants_user_id ON community_feature_drop_participants(user_id);