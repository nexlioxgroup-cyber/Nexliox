-- Add user_id column to ai_requests table
ALTER TABLE ai_requests ADD COLUMN user_id VARCHAR(255);

-- Create index for user_id
CREATE INDEX idx_ai_requests_user_id ON ai_requests(user_id);