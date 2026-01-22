-- Align database schema with specification
-- Rename tables and add missing fields

-- Rename recommendations table to recommend_requests
ALTER TABLE recommendations RENAME TO recommend_requests;

-- Add missing fields to recommend_requests table
ALTER TABLE recommend_requests 
  ADD COLUMN IF NOT EXISTS model_version VARCHAR(50),
  ADD COLUMN IF NOT EXISTS algorithm_type VARCHAR(50),
  ADD COLUMN IF NOT EXISTS confidence_score DECIMAL(5, 4),
  ADD COLUMN IF NOT EXISTS expires_at TIMESTAMP WITH TIME ZONE;

-- Update indexes for renamed table
DROP INDEX IF EXISTS idx_recommendations_user_id;
DROP INDEX IF EXISTS idx_recommendations_created_at;

CREATE INDEX idx_recommend_requests_user_id ON recommend_requests(user_id);
CREATE INDEX idx_recommend_requests_created_at ON recommend_requests(created_at);
CREATE INDEX idx_recommend_requests_expires_at ON recommend_requests(expires_at);

-- Create model_features table (was candidates table)
ALTER TABLE candidates RENAME TO model_features;

-- Add missing fields to model_features table
ALTER TABLE model_features
  ADD COLUMN IF NOT EXISTS model_version VARCHAR(50),
  ADD COLUMN IF NOT EXISTS feature_vector JSONB,
  ADD COLUMN IF NOT EXISTS updated_at TIMESTAMP WITH TIME ZONE;

-- Update indexes for renamed table
DROP INDEX IF EXISTS idx_candidates_type;
DROP INDEX IF EXISTS idx_candidates_score;

CREATE INDEX idx_model_features_type ON model_features(type);
CREATE INDEX idx_model_features_score ON model_features(score DESC);
CREATE INDEX idx_model_features_model_version ON model_features(model_version);

-- Create recommend_metrics table (was recommendation_feedback table)
ALTER TABLE recommendation_feedback RENAME TO recommend_metrics;

-- Add missing fields to recommend_metrics table
ALTER TABLE recommend_metrics
  ADD COLUMN IF NOT EXISTS model_version VARCHAR(50),
  ADD COLUMN IF NOT EXISTS metric_type VARCHAR(50),
  ADD COLUMN IF NOT EXISTS metric_value DECIMAL(10, 6),
  ADD COLUMN IF NOT EXISTS context JSONB;

-- Update indexes for renamed table
DROP INDEX IF EXISTS idx_recommendation_feedback_recommendation_id;
DROP INDEX IF EXISTS idx_recommendation_feedback_candidate_id;
DROP INDEX IF EXISTS idx_recommendation_feedback_timestamp;

CREATE INDEX idx_recommend_metrics_recommendation_id ON recommend_metrics(recommendation_id);
CREATE INDEX idx_recommend_metrics_candidate_id ON recommend_metrics(candidate_id);
CREATE INDEX idx_recommend_metrics_timestamp ON recommend_metrics(timestamp);
CREATE INDEX idx_recommend_metrics_model_version ON recommend_metrics(model_version);