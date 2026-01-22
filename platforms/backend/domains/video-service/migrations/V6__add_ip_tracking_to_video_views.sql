-- Add IP tracking columns to video_views table for fraud detection

-- Add ip_address column
ALTER TABLE video_views ADD COLUMN IF NOT EXISTS ip_address VARCHAR(45);

-- Add user_agent column
ALTER TABLE video_views ADD COLUMN IF NOT EXISTS user_agent TEXT;

-- Create indexes for the new columns
CREATE INDEX IF NOT EXISTS idx_video_views_ip_address ON video_views(ip_address);
CREATE INDEX IF NOT EXISTS idx_video_views_user_agent ON video_views(user_agent);