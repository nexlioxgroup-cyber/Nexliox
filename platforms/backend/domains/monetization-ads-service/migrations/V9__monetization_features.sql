-- Migration: Add monetization features - coin earnings, user rewards, payouts
-- Date: 2026-01-01
-- Author: Qoder

-- Create coin_earnings table
CREATE TABLE coin_earnings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    amount INTEGER NOT NULL,
    reason VARCHAR(100) NOT NULL,
    source_type VARCHAR(50) NOT NULL,  -- 'ad_impression', 'ad_click', 'skill_room', 'quest_completion', 'badge_earned', etc.
    source_id UUID,                    -- ID of the source that generated coins (e.g., impression_id, click_id)
    metadata JSONB,                    -- Additional metadata about the earning
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create user_rewards table
CREATE TABLE user_rewards (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    reward_type VARCHAR(50) NOT NULL,  -- 'badge', 'feature_unlock', 'coin_bonus', 'special_access', etc.
    reward_name VARCHAR(255) NOT NULL,
    reward_description TEXT,
    reward_value TEXT,                 -- Value of the reward (e.g., badge name, feature ID, coin amount)
    metadata JSONB,                    -- Additional metadata about the reward
    claimed BOOLEAN NOT NULL DEFAULT FALSE,
    claimed_at TIMESTAMP WITH TIME ZONE,
    expires_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create user_coins_balance table
CREATE TABLE user_coins_balance (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL UNIQUE,
    total_coins INTEGER NOT NULL DEFAULT 0,
    available_coins INTEGER NOT NULL DEFAULT 0,  -- Available for spending
    locked_coins INTEGER NOT NULL DEFAULT 0,    -- Locked coins (e.g., from unclaimed rewards)
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create payouts table
CREATE TABLE payouts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    amount DECIMAL(12, 2) NOT NULL,
    currency VARCHAR(3) NOT NULL DEFAULT 'INR',
    payout_method VARCHAR(50) NOT NULL,  -- 'bank_transfer', 'upi', 'paypal', etc.
    payout_method_details JSONB,         -- Details for the payout method (account number, UPI ID, etc.)
    status VARCHAR(20) NOT NULL DEFAULT 'pending',  -- pending, processing, completed, failed, cancelled
    transaction_id VARCHAR(255),         -- External transaction ID
    requested_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    processed_at TIMESTAMP WITH TIME ZONE,
    completed_at TIMESTAMP WITH TIME ZONE,
    failure_reason TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create paid_skill_rooms table
CREATE TABLE paid_skill_rooms (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    price_in_coins INTEGER NOT NULL,
    price_in_inr DECIMAL(10, 2) NOT NULL,
    access_type VARCHAR(50) NOT NULL,    -- 'one_time', 'subscription', 'time_limited'
    duration_minutes INTEGER,            -- For time-limited access
    metadata JSONB,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create user_skill_room_access table
CREATE TABLE user_skill_room_access (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    skill_room_id UUID NOT NULL,
    purchase_type VARCHAR(50) NOT NULL,  -- 'coins', 'inr', 'free_trial', 'reward'
    purchase_amount DECIMAL(10, 2),      -- Amount paid in currency
    coins_spent INTEGER,                 -- Coins spent if purchase_type is 'coins'
    access_start TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    access_end TIMESTAMP WITH TIME ZONE,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create pixora_badges table
CREATE TABLE pixora_badges (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    category VARCHAR(50) NOT NULL,       -- 'monetization', 'engagement', 'achievement', etc.
    reward_coins INTEGER DEFAULT 0,
    metadata JSONB,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create user_pixora_badges table
CREATE TABLE user_pixora_badges (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    badge_id UUID NOT NULL,
    earned_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    is_claimed BOOLEAN NOT NULL DEFAULT FALSE,
    claimed_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create prolink_features table
CREATE TABLE prolink_features (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    feature_name VARCHAR(255) NOT NULL,
    description TEXT,
    price_in_coins INTEGER,
    price_in_inr DECIMAL(10, 2),
    access_type VARCHAR(50) NOT NULL,    -- 'one_time', 'subscription'
    metadata JSONB,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create user_prolink_features table
CREATE TABLE user_prolink_features (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    feature_id UUID NOT NULL,
    purchase_type VARCHAR(50) NOT NULL,  -- 'coins', 'inr', 'free_trial', 'reward'
    purchase_amount DECIMAL(10, 2),      -- Amount paid in currency
    coins_spent INTEGER,                 -- Coins spent if purchase_type is 'coins'
    access_start TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    access_end TIMESTAMP WITH TIME ZONE,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create feature_unlock_quests table
CREATE TABLE feature_unlock_quests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    quest_name VARCHAR(255) NOT NULL,
    description TEXT,
    reward_type VARCHAR(50) NOT NULL,    -- 'feature_access', 'badge', 'coins', 'special_item'
    reward_value TEXT,                   -- ID of feature, badge name, coin amount, etc.
    required_actions JSONB,              -- Actions required to complete the quest
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create user_quest_progress table
CREATE TABLE user_quest_progress (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    quest_id UUID NOT NULL,
    progress JSONB,                      -- Progress tracking for the quest
    is_completed BOOLEAN NOT NULL DEFAULT FALSE,
    completed_at TIMESTAMP WITH TIME ZONE,
    is_reward_claimed BOOLEAN NOT NULL DEFAULT FALSE,
    reward_claimed_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for better query performance
CREATE INDEX idx_coin_earnings_user_id ON coin_earnings(user_id);
CREATE INDEX idx_coin_earnings_source_type ON coin_earnings(source_type);
CREATE INDEX idx_coin_earnings_created_at ON coin_earnings(created_at);

CREATE INDEX idx_user_rewards_user_id ON user_rewards(user_id);
CREATE INDEX idx_user_rewards_reward_type ON user_rewards(reward_type);
CREATE INDEX idx_user_rewards_claimed ON user_rewards(claimed);

CREATE INDEX idx_user_coins_balance_user_id ON user_coins_balance(user_id);

CREATE INDEX idx_payouts_user_id ON payouts(user_id);
CREATE INDEX idx_payouts_status ON payouts(status);
CREATE INDEX idx_payouts_currency ON payouts(currency);

CREATE INDEX idx_paid_skill_rooms_active ON paid_skill_rooms(is_active);
CREATE INDEX idx_paid_skill_rooms_price ON paid_skill_rooms(price_in_coins);

CREATE INDEX idx_user_skill_room_access_user_id ON user_skill_room_access(user_id);
CREATE INDEX idx_user_skill_room_access_skill_room_id ON user_skill_room_access(skill_room_id);
CREATE INDEX idx_user_skill_room_access_active ON user_skill_room_access(is_active);

CREATE INDEX idx_pixora_badges_category ON pixora_badges(category);
CREATE INDEX idx_pixora_badges_active ON pixora_badges(is_active);

CREATE INDEX idx_user_pixora_badges_user_id ON user_pixora_badges(user_id);
CREATE INDEX idx_user_pixora_badges_badge_id ON user_pixora_badges(badge_id);

CREATE INDEX idx_prolink_features_active ON prolink_features(is_active);

CREATE INDEX idx_user_prolink_features_user_id ON user_prolink_features(user_id);
CREATE INDEX idx_user_prolink_features_feature_id ON user_prolink_features(feature_id);

CREATE INDEX idx_feature_unlock_quests_active ON feature_unlock_quests(is_active);

CREATE INDEX idx_user_quest_progress_user_id ON user_quest_progress(user_id);
CREATE INDEX idx_user_quest_progress_quest_id ON user_quest_progress(quest_id);
CREATE INDEX idx_user_quest_progress_completed ON user_quest_progress(is_completed);

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers to automatically update updated_at
CREATE TRIGGER update_user_coins_balance_updated_at BEFORE UPDATE ON user_coins_balance
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_payouts_updated_at BEFORE UPDATE ON payouts
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_paid_skill_rooms_updated_at BEFORE UPDATE ON paid_skill_rooms
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_user_quest_progress_updated_at BEFORE UPDATE ON user_quest_progress
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();