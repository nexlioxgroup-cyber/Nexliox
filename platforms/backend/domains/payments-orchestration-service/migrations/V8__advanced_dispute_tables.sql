-- Create dispute evidence table
CREATE TABLE IF NOT EXISTS dispute_evidence (
    id VARCHAR(255) PRIMARY KEY,
    dispute_id VARCHAR(255) NOT NULL REFERENCES disputes(id) ON DELETE CASCADE,
    type VARCHAR(50) NOT NULL,
    url TEXT NOT NULL,
    description TEXT,
    uploaded_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    uploaded_by VARCHAR(255) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Create dispute workflows table
CREATE TABLE IF NOT EXISTS dispute_workflows (
    id VARCHAR(255) PRIMARY KEY,
    dispute_id VARCHAR(255) NOT NULL REFERENCES disputes(id) ON DELETE CASCADE,
    workflow_type VARCHAR(50) NOT NULL,
    steps JSONB NOT NULL,
    current_step_index INTEGER NOT NULL DEFAULT 0,
    status VARCHAR(50) NOT NULL DEFAULT 'active',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Add columns to disputes table for advanced features
ALTER TABLE disputes 
ADD COLUMN IF NOT EXISTS workflow_id VARCHAR(255) REFERENCES dispute_workflows(id),
ADD COLUMN IF NOT EXISTS evidence_ids TEXT[] DEFAULT '{}',
ADD COLUMN IF NOT EXISTS mediation_notes TEXT,
ADD COLUMN IF NOT EXISTS escalation_level INTEGER NOT NULL DEFAULT 0,
ADD COLUMN IF NOT EXISTS priority VARCHAR(20) NOT NULL DEFAULT 'medium',
ADD COLUMN IF NOT EXISTS estimated_resolution_date TIMESTAMP;

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_dispute_evidence_dispute_id ON dispute_evidence(dispute_id);
CREATE INDEX IF NOT EXISTS idx_dispute_evidence_uploaded_at ON dispute_evidence(uploaded_at);
CREATE INDEX IF NOT EXISTS idx_dispute_workflows_dispute_id ON dispute_workflows(dispute_id);
CREATE INDEX IF NOT EXISTS idx_dispute_workflows_status ON dispute_workflows(status);
CREATE INDEX IF NOT EXISTS idx_disputes_workflow_id ON disputes(workflow_id);
CREATE INDEX IF NOT EXISTS idx_disputes_priority ON disputes(priority);
CREATE INDEX IF NOT EXISTS idx_disputes_escalation_level ON disputes(escalation_level);
CREATE INDEX IF NOT EXISTS idx_disputes_estimated_resolution_date ON disputes(estimated_resolution_date);