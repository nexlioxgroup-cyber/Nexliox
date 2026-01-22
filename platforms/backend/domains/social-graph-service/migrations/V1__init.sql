-- Social Graph Service Database Schema

-- Create edges table
CREATE TABLE edges (
  id UUID PRIMARY KEY,
  from_user_id UUID NOT NULL,
  to_user_id UUID NOT NULL,
  type VARCHAR(20) NOT NULL, -- 'follow', 'block', 'mute'
  metadata JSONB,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Add indexes to edges table
CREATE INDEX idx_edges_from_user_type ON edges (from_user_id, type);
CREATE INDEX idx_edges_to_user_type ON edges (to_user_id, type);
CREATE INDEX idx_edges_from_to ON edges (from_user_id, to_user_id);

-- Create follow_requests table
CREATE TABLE follow_requests (
  id UUID PRIMARY KEY,
  from_user_id UUID NOT NULL,
  to_user_id UUID NOT NULL,
  status VARCHAR(20) NOT NULL, -- 'pending', 'accepted', 'rejected', 'expired'
  expires_at TIMESTAMP,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Add indexes to follow_requests table
CREATE INDEX idx_follow_requests_from_user ON follow_requests (from_user_id);
CREATE INDEX idx_follow_requests_to_user ON follow_requests (to_user_id);
CREATE INDEX idx_follow_requests_status ON follow_requests (status);

-- Create counters table
CREATE TABLE counters (
  user_id UUID PRIMARY KEY,
  followers_count INTEGER NOT NULL DEFAULT 0,
  following_count INTEGER NOT NULL DEFAULT 0,
  blocked_count INTEGER NOT NULL DEFAULT 0,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Create edge_audit table
CREATE TABLE edge_audit (
  id UUID PRIMARY KEY,
  from_user_id UUID NOT NULL,
  to_user_id UUID NOT NULL,
  action VARCHAR(20) NOT NULL, -- 'follow', 'unfollow', 'block', 'unblock', 'mute', 'unmute'
  metadata JSONB,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Add indexes to edge_audit table
CREATE INDEX idx_edge_audit_from_user ON edge_audit (from_user_id);
CREATE INDEX idx_edge_audit_to_user ON edge_audit (to_user_id);
CREATE INDEX idx_edge_audit_action ON edge_audit (action);
CREATE INDEX idx_edge_audit_created_at ON edge_audit (created_at);

-- Add trigger function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
   NEW.updated_at = CURRENT_TIMESTAMP;
   RETURN NEW;
END;
$$ language 'plpgsql';

-- Add triggers to update updated_at timestamp
CREATE TRIGGER update_edges_updated_at BEFORE UPDATE ON edges FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_follow_requests_updated_at BEFORE UPDATE ON follow_requests FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
CREATE TRIGGER update_counters_updated_at BEFORE UPDATE ON counters FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();