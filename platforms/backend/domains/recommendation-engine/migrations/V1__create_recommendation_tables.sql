-- Create recommendations table
CREATE TABLE recommendations (
    id VARCHAR(255) PRIMARY KEY,
    user_id VARCHAR(255) NOT NULL,
    candidates JSONB NOT NULL,
    context JSONB NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    served_at TIMESTAMP WITH TIME ZONE
);

CREATE INDEX idx_recommendations_user_id ON recommendations(user_id);
CREATE INDEX idx_recommendations_created_at ON recommendations(created_at);

-- Create candidates table
CREATE TABLE candidates (
    id VARCHAR(255) PRIMARY KEY,
    type VARCHAR(50) NOT NULL,
    score DECIMAL(10, 6) NOT NULL,
    features JSONB NOT NULL,
    metadata JSONB NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_candidates_type ON candidates(type);
CREATE INDEX idx_candidates_score ON candidates(score DESC);

-- Create recommendation_feedback table
CREATE TABLE recommendation_feedback (
    id SERIAL PRIMARY KEY,
    recommendation_id VARCHAR(255) NOT NULL,
    candidate_id VARCHAR(255) NOT NULL,
    feedback VARCHAR(20) NOT NULL,
    timestamp TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_recommendation_feedback_recommendation_id ON recommendation_feedback(recommendation_id);
CREATE INDEX idx_recommendation_feedback_candidate_id ON recommendation_feedback(candidate_id);
CREATE INDEX idx_recommendation_feedback_timestamp ON recommendation_feedback(timestamp);