-- Add copyright_disputes table for DMCA takedown functionality

-- Create copyright_disputes table
CREATE TABLE copyright_disputes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    match_id UUID NOT NULL REFERENCES copyright_matches(id) ON DELETE CASCADE,
    video_id UUID NOT NULL REFERENCES videos(id) ON DELETE CASCADE,
    filer_user_id UUID NOT NULL,
    reason VARCHAR(100) NOT NULL,
    description TEXT,
    status VARCHAR(20) NOT NULL DEFAULT 'pending',
    resolution TEXT,
    evidence_urls JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    resolved_at TIMESTAMP WITH TIME ZONE
);

-- Create indexes for copyright_disputes table
CREATE INDEX idx_copyright_disputes_match_id ON copyright_disputes(match_id);
CREATE INDEX idx_copyright_disputes_video_id ON copyright_disputes(video_id);
CREATE INDEX idx_copyright_disputes_filer_user_id ON copyright_disputes(filer_user_id);
CREATE INDEX idx_copyright_disputes_status ON copyright_disputes(status);
CREATE INDEX idx_copyright_disputes_created_at ON copyright_disputes(created_at);

-- Create trigger to automatically update updated_at timestamp
CREATE TRIGGER update_copyright_disputes_updated_at BEFORE UPDATE ON copyright_disputes
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();