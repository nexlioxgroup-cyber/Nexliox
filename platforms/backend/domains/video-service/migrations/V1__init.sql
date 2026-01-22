-- Video Service Initial Migration

-- Create videos table
CREATE TABLE videos (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    duration INTEGER,
    storage_refs JSONB NOT NULL,
    thumb_ref VARCHAR(512),
    captions_ref VARCHAR(512),
    view_counts JSONB,
    status VARCHAR(20) DEFAULT 'processing',
    visibility VARCHAR(20) DEFAULT 'public',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE
);

-- Create indexes for videos table
CREATE INDEX idx_videos_user_id ON videos(user_id);
CREATE INDEX idx_videos_status ON videos(status);
CREATE INDEX idx_videos_visibility ON videos(visibility);
CREATE INDEX idx_videos_created_at ON videos(created_at);

-- Create transcoding_jobs table
CREATE TABLE transcoding_jobs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    video_id UUID NOT NULL REFERENCES videos(id),
    profile VARCHAR(20) NOT NULL,
    status VARCHAR(20) DEFAULT 'pending',
    assigned_worker VARCHAR(100),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for transcoding_jobs table
CREATE INDEX idx_transcoding_jobs_video_id ON transcoding_jobs(video_id);
CREATE INDEX idx_transcoding_jobs_status ON transcoding_jobs(status);
CREATE INDEX idx_transcoding_jobs_assigned_worker ON transcoding_jobs(assigned_worker);

-- Create video_views table
CREATE TABLE video_views (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    video_id UUID NOT NULL REFERENCES videos(id),
    user_id UUID,
    playback_position INTEGER,
    viewport_fraction NUMERIC(5,2),
    counted BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for video_views table
CREATE INDEX idx_video_views_video_id ON video_views(video_id);
CREATE INDEX idx_video_views_user_id ON video_views(user_id);
CREATE INDEX idx_video_views_counted ON video_views(counted);
CREATE INDEX idx_video_views_created_at ON video_views(created_at);

-- Create video_fingerprints table
CREATE TABLE video_fingerprints (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    video_id UUID NOT NULL REFERENCES videos(id),
    fingerprint_hash VARCHAR(128) NOT NULL,
    audio_segments JSONB,
    video_segments JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for video_fingerprints table
CREATE INDEX idx_video_fingerprints_video_id ON video_fingerprints(video_id);
CREATE INDEX idx_video_fingerprints_fingerprint_hash ON video_fingerprints(fingerprint_hash);

-- Create copyright_matches table
CREATE TABLE copyright_matches (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    video_id UUID NOT NULL REFERENCES videos(id),
    reference_id UUID NOT NULL,
    match_score NUMERIC(5,2),
    policy JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for copyright_matches table
CREATE INDEX idx_copyright_matches_video_id ON copyright_matches(video_id);
CREATE INDEX idx_copyright_matches_reference_id ON copyright_matches(reference_id);
CREATE INDEX idx_copyright_matches_match_score ON copyright_matches(match_score);

-- Create copyright_policies table
CREATE TABLE copyright_policies (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    reference_id UUID NOT NULL,
    action VARCHAR(20) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for copyright_policies table
CREATE INDEX idx_copyright_policies_reference_id ON copyright_policies(reference_id);
CREATE INDEX idx_copyright_policies_action ON copyright_policies(action);

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers to automatically update updated_at timestamp
CREATE TRIGGER update_videos_updated_at BEFORE UPDATE ON videos
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_transcoding_jobs_updated_at BEFORE UPDATE ON transcoding_jobs
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_copyright_policies_updated_at BEFORE UPDATE ON copyright_policies
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();