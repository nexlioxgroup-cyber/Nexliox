-- Add geo_restrictions table for video geo-restriction functionality

-- Create geo_restrictions table
CREATE TABLE geo_restrictions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    video_id UUID NOT NULL REFERENCES videos(id) ON DELETE CASCADE,
    allowed_regions JSONB,
    blocked_regions JSONB,
    whitelist_mode BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for geo_restrictions table
CREATE INDEX idx_geo_restrictions_video_id ON geo_restrictions(video_id);
CREATE INDEX idx_geo_restrictions_whitelist_mode ON geo_restrictions(whitelist_mode);
CREATE INDEX idx_geo_restrictions_created_at ON geo_restrictions(created_at);

-- Create trigger to automatically update updated_at timestamp
CREATE TRIGGER update_geo_restrictions_updated_at BEFORE UPDATE ON geo_restrictions
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();