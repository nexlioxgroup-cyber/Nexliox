-- Add error tracking columns to model_versions table
ALTER TABLE model_versions 
ADD COLUMN IF NOT EXISTS error_count INTEGER NOT NULL DEFAULT 0,
ADD COLUMN IF NOT EXISTS total_count INTEGER NOT NULL DEFAULT 0,
ADD COLUMN IF NOT EXISTS is_enabled BOOLEAN NOT NULL DEFAULT true;

-- Create indexes for the new columns
CREATE INDEX IF NOT EXISTS idx_model_versions_error_count ON model_versions(error_count);
CREATE INDEX IF NOT EXISTS idx_model_versions_total_count ON model_versions(total_count);
CREATE INDEX IF NOT EXISTS idx_model_versions_is_enabled ON model_versions(is_enabled);