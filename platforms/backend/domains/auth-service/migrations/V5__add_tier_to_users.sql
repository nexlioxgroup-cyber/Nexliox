-- Add tier column to users table
ALTER TABLE users ADD COLUMN tier VARCHAR(20) DEFAULT 'basic';

-- Add constraint to ensure tier values are valid
ALTER TABLE users ADD CONSTRAINT valid_tier CHECK (tier IN ('basic', 'silver', 'gold'));

-- Add index for tier column for faster queries
CREATE INDEX idx_users_tier ON users(tier);