-- Tables for reindex operations and rollback capabilities

-- Reindex operations table
CREATE TABLE IF NOT EXISTS reindex_operations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    content_type VARCHAR(255) NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'pending', -- pending, in_progress, completed, failed, rolled_back
    start_time TIMESTAMP WITH TIME ZONE NOT NULL,
    end_time TIMESTAMP WITH TIME ZONE,
    progress INTEGER NOT NULL DEFAULT 0, -- 0-100
    total_items INTEGER NOT NULL DEFAULT 0,
    processed_items INTEGER NOT NULL DEFAULT 0,
    failed_items INTEGER NOT NULL DEFAULT 0,
    created_by VARCHAR(255) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    rollback_operation_id UUID REFERENCES rollback_operations(id)
);

-- Reindex items table
CREATE TABLE IF NOT EXISTS reindex_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    reindex_operation_id UUID NOT NULL REFERENCES reindex_operations(id) ON DELETE CASCADE,
    content_id VARCHAR(255) NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'pending', -- pending, processed, failed
    error_message TEXT,
    processed_at TIMESTAMP WITH TIME ZONE,
    retries INTEGER NOT NULL DEFAULT 0
);

-- Rollback operations table
CREATE TABLE IF NOT EXISTS rollback_operations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    original_reindex_operation_id UUID NOT NULL REFERENCES reindex_operations(id) ON DELETE CASCADE,
    status VARCHAR(50) NOT NULL DEFAULT 'pending', -- pending, in_progress, completed, failed
    start_time TIMESTAMP WITH TIME ZONE NOT NULL,
    end_time TIMESTAMP WITH TIME ZONE,
    progress INTEGER NOT NULL DEFAULT 0, -- 0-100
    total_items INTEGER NOT NULL DEFAULT 0,
    processed_items INTEGER NOT NULL DEFAULT 0,
    failed_items INTEGER NOT NULL DEFAULT 0,
    created_by VARCHAR(255) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for efficient querying
CREATE INDEX IF NOT EXISTS idx_reindex_operations_content_type ON reindex_operations(content_type);
CREATE INDEX IF NOT EXISTS idx_reindex_operations_status ON reindex_operations(status);
CREATE INDEX IF NOT EXISTS idx_reindex_operations_created_by ON reindex_operations(created_by);
CREATE INDEX IF NOT EXISTS idx_reindex_operations_start_time ON reindex_operations(start_time);
CREATE INDEX IF NOT EXISTS idx_reindex_items_reindex_operation_id ON reindex_items(reindex_operation_id);
CREATE INDEX IF NOT EXISTS idx_reindex_items_content_id ON reindex_items(content_id);
CREATE INDEX IF NOT EXISTS idx_reindex_items_status ON reindex_items(status);
CREATE INDEX IF NOT EXISTS idx_rollback_operations_original_reindex_operation_id ON rollback_operations(original_reindex_operation_id);
CREATE INDEX IF NOT EXISTS idx_rollback_operations_status ON rollback_operations(status);

-- Comments for documentation
COMMENT ON TABLE reindex_operations IS 'Reindex operations for testing and rollback capabilities';
COMMENT ON COLUMN reindex_operations.id IS 'Unique identifier for the reindex operation';
COMMENT ON COLUMN reindex_operations.content_type IS 'Content type being reindexed';
COMMENT ON COLUMN reindex_operations.status IS 'Current status of the reindex operation';
COMMENT ON COLUMN reindex_operations.start_time IS 'When the reindex operation started';
COMMENT ON COLUMN reindex_operations.end_time IS 'When the reindex operation ended';
COMMENT ON COLUMN reindex_operations.progress IS 'Progress percentage (0-100)';
COMMENT ON COLUMN reindex_operations.total_items IS 'Total number of items to reindex';
COMMENT ON COLUMN reindex_operations.processed_items IS 'Number of items processed';
COMMENT ON COLUMN reindex_operations.failed_items IS 'Number of items that failed';
COMMENT ON COLUMN reindex_operations.created_by IS 'User who initiated the reindex operation';
COMMENT ON COLUMN reindex_operations.rollback_operation_id IS 'Reference to rollback operation if one exists';

COMMENT ON TABLE reindex_items IS 'Individual items in reindex operations';
COMMENT ON COLUMN reindex_items.id IS 'Unique identifier for the reindex item';
COMMENT ON COLUMN reindex_items.reindex_operation_id IS 'Reference to the reindex operation';
COMMENT ON COLUMN reindex_items.content_id IS 'ID of the content being reindexed';
COMMENT ON COLUMN reindex_items.status IS 'Current status of the reindex item';
COMMENT ON COLUMN reindex_items.error_message IS 'Error message if the item failed';
COMMENT ON COLUMN reindex_items.processed_at IS 'When the item was processed';
COMMENT ON COLUMN reindex_items.retries IS 'Number of retries for failed items';

COMMENT ON TABLE rollback_operations IS 'Rollback operations for reindex operations';
COMMENT ON COLUMN rollback_operations.id IS 'Unique identifier for the rollback operation';
COMMENT ON COLUMN rollback_operations.original_reindex_operation_id IS 'Reference to the original reindex operation';
COMMENT ON COLUMN rollback_operations.status IS 'Current status of the rollback operation';
COMMENT ON COLUMN rollback_operations.start_time IS 'When the rollback operation started';
COMMENT ON COLUMN rollback_operations.end_time IS 'When the rollback operation ended';
COMMENT ON COLUMN rollback_operations.progress IS 'Progress percentage (0-100)';
COMMENT ON COLUMN rollback_operations.total_items IS 'Total number of items to rollback';
COMMENT ON COLUMN rollback_operations.processed_items IS 'Number of items processed';
COMMENT ON COLUMN rollback_operations.failed_items IS 'Number of items that failed';
COMMENT ON COLUMN rollback_operations.created_by IS 'User who initiated the rollback operation';