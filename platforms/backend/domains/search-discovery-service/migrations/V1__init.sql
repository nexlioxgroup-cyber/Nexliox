-- Search & Discovery Service Database Schema

-- Table for search queries (for analytics and logging)
CREATE TABLE search_queries (
    id VARCHAR(255) PRIMARY KEY,
    query_text TEXT NOT NULL,
    type VARCHAR(50) NOT NULL,
    filters JSONB,
    page INTEGER NOT NULL,
    size INTEGER NOT NULL,
    user_id VARCHAR(255),
    session_id VARCHAR(255),
    timestamp TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for search_queries
CREATE INDEX idx_search_queries_user_id ON search_queries(user_id);
CREATE INDEX idx_search_queries_timestamp ON search_queries(timestamp);
CREATE INDEX idx_search_queries_type ON search_queries(type);

-- Table for autocomplete suggestions
CREATE TABLE autocomplete_suggestions (
    id VARCHAR(255) PRIMARY KEY,
    query_text TEXT NOT NULL,
    type VARCHAR(50) NOT NULL,
    score DECIMAL(10,4) NOT NULL,
    usage_count INTEGER NOT NULL DEFAULT 0,
    last_used_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for autocomplete_suggestions
CREATE INDEX idx_autocomplete_suggestions_query_text ON autocomplete_suggestions(query_text);
CREATE INDEX idx_autocomplete_suggestions_type ON autocomplete_suggestions(type);
CREATE INDEX idx_autocomplete_suggestions_score ON autocomplete_suggestions(score);
CREATE INDEX idx_autocomplete_suggestions_last_used_at ON autocomplete_suggestions(last_used_at);

-- Table for trending topics
CREATE TABLE trending_topics (
    id VARCHAR(255) PRIMARY KEY,
    text TEXT NOT NULL,
    type VARCHAR(50) NOT NULL,
    score DECIMAL(10,4) NOT NULL,
    engagement_baseline INTEGER NOT NULL,
    current_engagement INTEGER NOT NULL,
    scope VARCHAR(20) NOT NULL CHECK (scope IN ('global', 'region')),
    region VARCHAR(100),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for trending_topics
CREATE INDEX idx_trending_topics_scope ON trending_topics(scope);
CREATE INDEX idx_trending_topics_region ON trending_topics(region);
CREATE INDEX idx_trending_topics_score ON trending_topics(score);
CREATE INDEX idx_trending_topics_updated_at ON trending_topics(updated_at);

-- Trigger to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_trending_topics_updated_at BEFORE UPDATE ON trending_topics
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();