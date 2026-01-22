-- Optimize indexes for better query performance

-- Add composite indexes for frequently queried combinations
-- For ai_requests table
CREATE INDEX IF NOT EXISTS idx_ai_requests_input_hash_created_at ON ai_requests(input_hash, created_at);
CREATE INDEX IF NOT EXISTS idx_ai_requests_service_model_created_at ON ai_requests(service, model_id, created_at);
CREATE INDEX IF NOT EXISTS idx_ai_requests_user_id_created_at ON ai_requests(user_id, created_at);

-- For model_versions table
CREATE INDEX IF NOT EXISTS idx_model_versions_name_version ON model_versions(model_name, version);
CREATE INDEX IF NOT EXISTS idx_model_versions_provider_name_version ON model_versions(provider, model_name, version);

-- For model_costs table
CREATE INDEX IF NOT EXISTS idx_model_costs_model_id_period ON model_costs(model_id, period);

-- For embedding_cache table
CREATE INDEX IF NOT EXISTS idx_embedding_cache_input_hash_ttl ON embedding_cache(input_hash, ttl);

-- For compliance tables
-- For dsr_export_requests table
CREATE INDEX IF NOT EXISTS idx_dsr_export_requests_user_id_status ON dsr_export_requests(user_id, status);
CREATE INDEX IF NOT EXISTS idx_dsr_export_requests_status_created_at ON dsr_export_requests(status, created_at);

-- For dsr_deletion_requests table
CREATE INDEX IF NOT EXISTS idx_dsr_deletion_requests_user_id_status ON dsr_deletion_requests(user_id, status);
CREATE INDEX IF NOT EXISTS idx_dsr_deletion_requests_status_created_at ON dsr_deletion_requests(status, created_at);

-- For dsr_anonymization_requests table
CREATE INDEX IF NOT EXISTS idx_dsr_anonymization_requests_user_id_status ON dsr_anonymization_requests(user_id, status);
CREATE INDEX IF NOT EXISTS idx_dsr_anonymization_requests_status_created_at ON dsr_anonymization_requests(status, created_at);

-- For audit_logs table
CREATE INDEX IF NOT EXISTS idx_audit_logs_user_id_created_at ON audit_logs(user_id, created_at);
CREATE INDEX IF NOT EXISTS idx_audit_logs_action_created_at ON audit_logs(action, created_at);
CREATE INDEX IF NOT EXISTS idx_audit_logs_resource_type_created_at ON audit_logs(resource_type, created_at);