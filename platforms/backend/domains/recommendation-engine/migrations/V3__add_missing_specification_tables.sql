-- Add missing tables according to specification

-- Create model_features table if it doesn't exist (in case the rename failed)
CREATE TABLE IF NOT EXISTS model_features (
    id VARCHAR(255) PRIMARY KEY,
    type VARCHAR(50) NOT NULL,
    score DECIMAL(10, 6) NOT NULL,
    features JSONB NOT NULL,
    metadata JSONB NOT NULL,
    model_version VARCHAR(50),
    feature_vector JSONB,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE
);

CREATE INDEX IF NOT EXISTS idx_model_features_type ON model_features(type);
CREATE INDEX IF NOT EXISTS idx_model_features_score ON model_features(score DESC);
CREATE INDEX IF NOT EXISTS idx_model_features_model_version ON model_features(model_version);

-- Create recommend_metrics table if it doesn't exist (in case the rename failed)
CREATE TABLE IF NOT EXISTS recommend_metrics (
    id SERIAL PRIMARY KEY,
    recommendation_id VARCHAR(255) NOT NULL,
    candidate_id VARCHAR(255) NOT NULL,
    feedback VARCHAR(20) NOT NULL,
    model_version VARCHAR(50),
    metric_type VARCHAR(50),
    metric_value DECIMAL(10, 6),
    context JSONB,
    timestamp TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_recommend_metrics_recommendation_id ON recommend_metrics(recommendation_id);
CREATE INDEX IF NOT EXISTS idx_recommend_metrics_candidate_id ON recommend_metrics(candidate_id);
CREATE INDEX IF NOT EXISTS idx_recommend_metrics_timestamp ON recommend_metrics(timestamp);
CREATE INDEX IF NOT EXISTS idx_recommend_metrics_model_version ON recommend_metrics(model_version);

-- Create recommend_requests table if it doesn't exist (in case the rename failed)
CREATE TABLE IF NOT EXISTS recommend_requests (
    id VARCHAR(255) PRIMARY KEY,
    user_id VARCHAR(255) NOT NULL,
    candidates JSONB NOT NULL,
    context JSONB NOT NULL,
    model_version VARCHAR(50),
    algorithm_type VARCHAR(50),
    confidence_score DECIMAL(5, 4),
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    served_at TIMESTAMP WITH TIME ZONE,
    expires_at TIMESTAMP WITH TIME ZONE
);

CREATE INDEX IF NOT EXISTS idx_recommend_requests_user_id ON recommend_requests(user_id);
CREATE INDEX IF NOT EXISTS idx_recommend_requests_created_at ON recommend_requests(created_at);
CREATE INDEX IF NOT EXISTS idx_recommend_requests_expires_at ON recommend_requests(expires_at);