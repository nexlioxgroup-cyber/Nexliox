-- User discovery preferences (discovery radius per user)

CREATE TABLE IF NOT EXISTS user_discovery_preferences (
    user_id UUID PRIMARY KEY,
    radius_meters INTEGER NOT NULL CHECK (radius_meters >= 500 AND radius_meters <= 5000),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_user_discovery_radius_user_id ON user_discovery_preferences(user_id);