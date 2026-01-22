-- AI Gateway Database Schema

-- Table for AI requests
CREATE TABLE ai_requests (
    id VARCHAR(255) PRIMARY KEY,
    user_id VARCHAR(255),
    service VARCHAR(100) NOT NULL,
    model_id VARCHAR(100) NOT NULL,
    latency_class VARCHAR(20) NOT NULL CHECK (latency_class IN ('real-time', 'offline')),
    input_hash VARCHAR(255) NOT NULL,
    status VARCHAR(20) NOT NULL CHECK (status IN ('pending', 'processing', 'completed', 'failed')),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for ai_requests
CREATE INDEX idx_ai_requests_user_id ON ai_requests(user_id);
CREATE INDEX idx_ai_requests_service_model ON ai_requests(service, model_id);
CREATE INDEX idx_ai_requests_status ON ai_requests(status);
CREATE INDEX idx_ai_requests_created_at ON ai_requests(created_at);

-- Table for model versions
CREATE TABLE model_versions (
    id VARCHAR(255) PRIMARY KEY,
    provider VARCHAR(100) NOT NULL,
    model_name VARCHAR(100) NOT NULL,
    version VARCHAR(100) NOT NULL,
    drift_score DECIMAL(5,4) NOT NULL DEFAULT 0.0000,
    last_checked TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for model_versions
CREATE INDEX idx_model_versions_provider ON model_versions(provider);
CREATE INDEX idx_model_versions_model_name ON model_versions(model_name);
CREATE INDEX idx_model_versions_drift_score ON model_versions(drift_score);

-- Table for embedding cache
CREATE TABLE embedding_cache (
    id VARCHAR(255) PRIMARY KEY,
    input_hash VARCHAR(255) NOT NULL UNIQUE,
    vector_ref VARCHAR(255) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    ttl TIMESTAMP NOT NULL
);

-- Indexes for embedding_cache
CREATE INDEX idx_embedding_cache_input_hash ON embedding_cache(input_hash);
CREATE INDEX idx_embedding_cache_ttl ON embedding_cache(ttl);

-- Table for model costs
CREATE TABLE model_costs (
    id VARCHAR(255) PRIMARY KEY,
    model_id VARCHAR(100) NOT NULL,
    usage_count INTEGER NOT NULL DEFAULT 0,
    cost_usd DECIMAL(10,4) NOT NULL DEFAULT 0.0000,
    period VARCHAR(7) NOT NULL, -- Format: YYYY-MM
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for model_costs
CREATE INDEX idx_model_costs_model_id ON model_costs(model_id);
CREATE INDEX idx_model_costs_period ON model_costs(period);

-- Trigger to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_ai_requests_updated_at BEFORE UPDATE ON ai_requests
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_model_versions_updated_at BEFORE UPDATE ON model_versions
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_model_costs_updated_at BEFORE UPDATE ON model_costs
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();