-- Tables for embedding consistency checks across model updates

-- Embedding samples table
CREATE TABLE IF NOT EXISTS embedding_samples (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    text TEXT NOT NULL,
    metadata JSONB,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Embedding consistency checks table
CREATE TABLE IF NOT EXISTS embedding_consistency_checks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    model_name VARCHAR(255) NOT NULL,
    model_version VARCHAR(50) NOT NULL,
    reference_model_name VARCHAR(255),
    reference_model_version VARCHAR(50),
    status VARCHAR(50) NOT NULL DEFAULT 'pending', -- pending, running, completed, failed
    start_time TIMESTAMP WITH TIME ZONE NOT NULL,
    end_time TIMESTAMP WITH TIME ZONE,
    total_samples INTEGER NOT NULL DEFAULT 0,
    processed_samples INTEGER NOT NULL DEFAULT 0,
    failed_samples INTEGER NOT NULL DEFAULT 0,
    consistency_score DECIMAL(5,4) NOT NULL DEFAULT 0.0, -- 0-1 score
    threshold DECIMAL(5,4) NOT NULL DEFAULT 0.95, -- Consistency threshold
    created_by VARCHAR(255) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Embedding consistency details table
CREATE TABLE IF NOT EXISTS embedding_consistency_details (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    consistency_check_id UUID NOT NULL REFERENCES embedding_consistency_checks(id) ON DELETE CASCADE,
    sample_id UUID NOT NULL REFERENCES embedding_samples(id) ON DELETE CASCADE,
    reference_embedding JSONB, -- Reference embedding vector
    test_embedding JSONB, -- Test embedding vector
    similarity DECIMAL(5,4), -- Cosine similarity between embeddings
    status VARCHAR(50) NOT NULL DEFAULT 'pending', -- pending, processed, failed
    error_message TEXT,
    processed_at TIMESTAMP WITH TIME ZONE
);

-- Indexes for efficient querying
CREATE INDEX IF NOT EXISTS idx_embedding_samples_created_at ON embedding_samples(created_at);
CREATE INDEX IF NOT EXISTS idx_embedding_consistency_checks_model ON embedding_consistency_checks(model_name, model_version);
CREATE INDEX IF NOT EXISTS idx_embedding_consistency_checks_status ON embedding_consistency_checks(status);
CREATE INDEX IF NOT EXISTS idx_embedding_consistency_checks_created_by ON embedding_consistency_checks(created_by);
CREATE INDEX IF NOT EXISTS idx_embedding_consistency_checks_start_time ON embedding_consistency_checks(start_time);
CREATE INDEX IF NOT EXISTS idx_embedding_consistency_details_check_id ON embedding_consistency_details(consistency_check_id);
CREATE INDEX IF NOT EXISTS idx_embedding_consistency_details_sample_id ON embedding_consistency_details(sample_id);
CREATE INDEX IF NOT EXISTS idx_embedding_consistency_details_status ON embedding_consistency_details(status);

-- Comments for documentation
COMMENT ON TABLE embedding_samples IS 'Text samples used for embedding consistency checks';
COMMENT ON COLUMN embedding_samples.id IS 'Unique identifier for the sample';
COMMENT ON COLUMN embedding_samples.text IS 'Text content for embedding generation';
COMMENT ON COLUMN embedding_samples.metadata IS 'Metadata about the sample';
COMMENT ON COLUMN embedding_samples.created_at IS 'When the sample was created';

COMMENT ON TABLE embedding_consistency_checks IS 'Embedding consistency checks across model updates';
COMMENT ON COLUMN embedding_consistency_checks.id IS 'Unique identifier for the consistency check';
COMMENT ON COLUMN embedding_consistency_checks.model_name IS 'Name of the model being tested';
COMMENT ON COLUMN embedding_consistency_checks.model_version IS 'Version of the model being tested';
COMMENT ON COLUMN embedding_consistency_checks.reference_model_name IS 'Name of the reference model';
COMMENT ON COLUMN embedding_consistency_checks.reference_model_version IS 'Version of the reference model';
COMMENT ON COLUMN embedding_consistency_checks.status IS 'Current status of the consistency check';
COMMENT ON COLUMN embedding_consistency_checks.start_time IS 'When the consistency check started';
COMMENT ON COLUMN embedding_consistency_checks.end_time IS 'When the consistency check ended';
COMMENT ON COLUMN embedding_consistency_checks.total_samples IS 'Total number of samples to check';
COMMENT ON COLUMN embedding_consistency_checks.processed_samples IS 'Number of samples processed';
COMMENT ON COLUMN embedding_consistency_checks.failed_samples IS 'Number of samples that failed';
COMMENT ON COLUMN embedding_consistency_checks.consistency_score IS 'Overall consistency score (0-1)';
COMMENT ON COLUMN embedding_consistency_checks.threshold IS 'Consistency threshold for passing';
COMMENT ON COLUMN embedding_consistency_checks.created_by IS 'User who initiated the consistency check';

COMMENT ON TABLE embedding_consistency_details IS 'Individual details of embedding consistency checks';
COMMENT ON COLUMN embedding_consistency_details.id IS 'Unique identifier for the detail';
COMMENT ON COLUMN embedding_consistency_details.consistency_check_id IS 'Reference to the consistency check';
COMMENT ON COLUMN embedding_consistency_details.sample_id IS 'Reference to the sample';
COMMENT ON COLUMN embedding_consistency_details.reference_embedding IS 'Reference embedding vector';
COMMENT ON COLUMN embedding_consistency_details.test_embedding IS 'Test embedding vector';
COMMENT ON COLUMN embedding_consistency_details.similarity IS 'Cosine similarity between embeddings';
COMMENT ON COLUMN embedding_consistency_details.status IS 'Current status of the detail';
COMMENT ON COLUMN embedding_consistency_details.error_message IS 'Error message if the detail failed';
COMMENT ON COLUMN embedding_consistency_details.processed_at IS 'When the detail was processed';