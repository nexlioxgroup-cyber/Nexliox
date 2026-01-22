-- E-Commerce Service Database Schema
-- Version 3: Add marketplace features

-- Add new columns to products table
ALTER TABLE products ADD COLUMN IF NOT EXISTS product_type VARCHAR(50) DEFAULT 'physical';
ALTER TABLE products ADD COLUMN IF NOT EXISTS metadata JSONB;
ALTER TABLE products ADD COLUMN IF NOT EXISTS is_community_driven BOOLEAN DEFAULT FALSE;
ALTER TABLE products ADD COLUMN IF NOT EXISTS community_votes INTEGER DEFAULT 0;
ALTER TABLE products ADD COLUMN IF NOT EXISTS is_skill_room BOOLEAN DEFAULT FALSE;
ALTER TABLE products ADD COLUMN IF NOT EXISTS skill_room_details JSONB;

-- Create indexes for new columns
CREATE INDEX IF NOT EXISTS idx_products_type ON products(product_type);
CREATE INDEX IF NOT EXISTS idx_products_community_driven ON products(is_community_driven);
CREATE INDEX IF NOT EXISTS idx_products_community_votes ON products(community_votes);
CREATE INDEX IF NOT EXISTS idx_products_is_skill_room ON products(is_skill_room);

-- Create payout_transactions table for INR payouts
CREATE TABLE IF NOT EXISTS payout_transactions (
    id VARCHAR(255) PRIMARY KEY,
    user_id VARCHAR(255) NOT NULL,
    amount DECIMAL(10, 2) NOT NULL,
    payout_method VARCHAR(50) NOT NULL, -- 'upi', 'paytm', 'gift_card', etc.
    payout_reference VARCHAR(255),
    status VARCHAR(50) NOT NULL, -- 'pending', 'processing', 'completed', 'failed'
    metadata JSONB,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for payout_transactions
CREATE INDEX IF NOT EXISTS idx_payout_transactions_user_id ON payout_transactions(user_id);
CREATE INDEX IF NOT EXISTS idx_payout_transactions_status ON payout_transactions(status);
CREATE INDEX IF NOT EXISTS idx_payout_transactions_created_at ON payout_transactions(created_at);

-- Create skill_room_bookings table for skill room bookings
CREATE TABLE IF NOT EXISTS skill_room_bookings (
    id VARCHAR(255) PRIMARY KEY,
    product_id VARCHAR(255) NOT NULL,
    user_id VARCHAR(255) NOT NULL,
    scheduled_time TIMESTAMP NOT NULL,
    duration INTEGER, -- in minutes
    status VARCHAR(50) NOT NULL, -- 'booked', 'completed', 'cancelled'
    metadata JSONB,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for skill_room_bookings
CREATE INDEX IF NOT EXISTS idx_skill_room_bookings_product_id ON skill_room_bookings(product_id);
CREATE INDEX IF NOT EXISTS idx_skill_room_bookings_user_id ON skill_room_bookings(user_id);
CREATE INDEX IF NOT EXISTS idx_skill_room_bookings_scheduled_time ON skill_room_bookings(scheduled_time);
CREATE INDEX IF NOT EXISTS idx_skill_room_bookings_status ON skill_room_bookings(status);

-- Create community_feature_votes table for community-driven features
CREATE TABLE IF NOT EXISTS community_feature_votes (
    id VARCHAR(255) PRIMARY KEY,
    product_id VARCHAR(255) NOT NULL,
    user_id VARCHAR(255) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for community_feature_votes
CREATE INDEX IF NOT EXISTS idx_community_votes_product_id ON community_feature_votes(product_id);
CREATE INDEX IF NOT EXISTS idx_community_votes_user_id ON community_feature_votes(user_id);

-- Add foreign key constraints
ALTER TABLE skill_room_bookings ADD CONSTRAINT fk_skill_room_bookings_product_id
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE;

-- Create function for automatic timestamp updates
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create trigger for payout_transactions
CREATE TRIGGER update_payout_transactions_updated_at 
    BEFORE UPDATE ON payout_transactions
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Create trigger for skill_room_bookings
CREATE TRIGGER update_skill_room_bookings_updated_at 
    BEFORE UPDATE ON skill_room_bookings
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Add comments for documentation
COMMENT ON TABLE payout_transactions IS 'Payout transactions for INR payouts via UPI, Paytm, etc.';
COMMENT ON TABLE skill_room_bookings IS 'Bookings for skill room sessions';
COMMENT ON TABLE community_feature_votes IS 'Votes for community-driven features';