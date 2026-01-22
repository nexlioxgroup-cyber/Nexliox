-- Add collaborative videos tables for multi-author support

-- Create collaborative_video_collaborators table
CREATE TABLE collaborative_video_collaborators (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    video_id UUID NOT NULL REFERENCES videos(id) ON DELETE CASCADE,
    user_id UUID NOT NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'contributor',
    contribution TEXT,
    credited BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create collaborative_video_requests table
CREATE TABLE collaborative_video_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    video_id UUID NOT NULL REFERENCES videos(id) ON DELETE CASCADE,
    requester_user_id UUID NOT NULL,
    target_user_id UUID NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'pending',
    message TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    responded_at TIMESTAMP WITH TIME ZONE
);

-- Create indexes for collaborative_video_collaborators table
CREATE INDEX idx_collaborative_video_collaborators_video_id ON collaborative_video_collaborators(video_id);
CREATE INDEX idx_collaborative_video_collaborators_user_id ON collaborative_video_collaborators(user_id);
CREATE INDEX idx_collaborative_video_collaborators_role ON collaborative_video_collaborators(role);

-- Create indexes for collaborative_video_requests table
CREATE INDEX idx_collaborative_video_requests_video_id ON collaborative_video_requests(video_id);
CREATE INDEX idx_collaborative_video_requests_requester_user_id ON collaborative_video_requests(requester_user_id);
CREATE INDEX idx_collaborative_video_requests_target_user_id ON collaborative_video_requests(target_user_id);
CREATE INDEX idx_collaborative_video_requests_status ON collaborative_video_requests(status);

-- Create trigger to automatically update updated_at timestamp
CREATE TRIGGER update_collaborative_video_collaborators_updated_at BEFORE UPDATE ON collaborative_video_collaborators
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_collaborative_video_requests_updated_at BEFORE UPDATE ON collaborative_video_requests
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();