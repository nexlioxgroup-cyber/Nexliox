-- Add new columns to asset_jobs table
ALTER TABLE asset_jobs ADD COLUMN job_data JSONB;
ALTER TABLE asset_jobs ADD COLUMN result JSONB;
ALTER TABLE asset_jobs ADD COLUMN updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW();

-- Create indexes for asset_jobs
CREATE INDEX idx_asset_jobs_job_type ON asset_jobs(job_type);
CREATE INDEX idx_asset_jobs_status ON asset_jobs(status);
CREATE INDEX idx_asset_jobs_worker_id ON asset_jobs(worker_id);
CREATE INDEX idx_asset_jobs_updated_at ON asset_jobs(updated_at);