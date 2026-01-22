-- Migration: Initial schema setup for User Profile Service
-- Date: 2023-01-01
-- Author: Nexliox Engineering

-- Create extension for UUID generation
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create profiles table
CREATE TABLE profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID UNIQUE NOT NULL,
    display_name VARCHAR(100) NOT NULL,
    handle VARCHAR(30) UNIQUE NOT NULL,
    bio TEXT,
    avatar_ref TEXT,
    privacy_flags JSONB NOT NULL DEFAULT '{"searchVisibility": true, "profileVisibility": "public", "contactVisibility": "followers_only"}',
    metrics_snapshot JSONB NOT NULL DEFAULT '{"followersCount": 0, "followingCount": 0, "postsCount": 0, "reputationScore": 0}',
    preferences JSONB,
    version INTEGER NOT NULL DEFAULT 1,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE
);

-- Create indexes for profiles table
CREATE INDEX idx_profiles_user_id ON profiles(user_id);
CREATE INDEX idx_profiles_handle ON profiles(handle);
CREATE INDEX idx_profiles_created_at ON profiles(created_at);
CREATE INDEX idx_profiles_updated_at ON profiles(updated_at);

-- Create profile_versions table
CREATE TABLE profile_versions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    profile_id UUID NOT NULL REFERENCES profiles(id),
    delta_json JSONB NOT NULL,
    version INTEGER NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for profile_versions table
CREATE INDEX idx_profile_versions_profile_id ON profile_versions(profile_id);
CREATE INDEX idx_profile_versions_version ON profile_versions(version);
CREATE INDEX idx_profile_versions_created_at ON profile_versions(created_at);

-- Create kyc_requests table
CREATE TABLE kyc_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    provider_id VARCHAR(50) NOT NULL,
    kyc_level VARCHAR(10) NOT NULL DEFAULT 'level_1',
    status VARCHAR(20) DEFAULT 'pending',
    result_meta JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for kyc_requests table
CREATE INDEX idx_kyc_requests_user_id ON kyc_requests(user_id);
CREATE INDEX idx_kyc_requests_status ON kyc_requests(status);
CREATE INDEX idx_kyc_requests_provider_id ON kyc_requests(provider_id);
CREATE INDEX idx_kyc_requests_created_at ON kyc_requests(created_at);

-- Create payout_accounts table
CREATE TABLE payout_accounts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL,
    encrypted_account_data_ref TEXT NOT NULL,
    account_type VARCHAR(50) NOT NULL,
    status VARCHAR(20) DEFAULT 'active',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for payout_accounts table
CREATE INDEX idx_payout_accounts_user_id ON payout_accounts(user_id);
CREATE INDEX idx_payout_accounts_status ON payout_accounts(status);
CREATE INDEX idx_payout_accounts_account_type ON payout_accounts(account_type);
CREATE INDEX idx_payout_accounts_created_at ON payout_accounts(created_at);

-- Create reserved_handles table
CREATE TABLE reserved_handles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    handle VARCHAR(30) UNIQUE NOT NULL,
    reserved_by_admin BOOLEAN DEFAULT FALSE,
    reserved_until TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for reserved_handles table
CREATE INDEX idx_reserved_handles_handle ON reserved_handles(handle);
CREATE INDEX idx_reserved_handles_reserved_until ON reserved_handles(reserved_until);
CREATE INDEX idx_reserved_handles_created_at ON reserved_handles(created_at);

-- Create followings table
CREATE TABLE followings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    follower_id UUID NOT NULL,
    following_id UUID NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(follower_id, following_id)
);

-- Create indexes for followings table
CREATE INDEX idx_followings_follower_id ON followings(follower_id);
CREATE INDEX idx_followings_following_id ON followings(following_id);
CREATE INDEX idx_followings_created_at ON followings(created_at);

-- Create blockings table
CREATE TABLE blockings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    blocker_id UUID NOT NULL,
    blocked_id UUID NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    UNIQUE(blocker_id, blocked_id)
);

-- Create indexes for blockings table
CREATE INDEX idx_blockings_blocker_id ON blockings(blocker_id);
CREATE INDEX idx_blockings_blocked_id ON blockings(blocked_id);
CREATE INDEX idx_blockings_created_at ON blockings(created_at);

-- Create profile_completeness table
CREATE TABLE profile_completeness (
    profile_id UUID PRIMARY KEY REFERENCES profiles(id),
    completeness_score INTEGER NOT NULL DEFAULT 0,
    missing_fields JSONB,
    last_calculated TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for profile_completeness table
CREATE INDEX idx_profile_completeness_score ON profile_completeness(completeness_score);
CREATE INDEX idx_profile_completeness_last_calculated ON profile_completeness(last_calculated);

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers to automatically update updated_at
CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON profiles
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_kyc_requests_updated_at BEFORE UPDATE ON kyc_requests
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_payout_accounts_updated_at BEFORE UPDATE ON payout_accounts
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Insert some reserved handles (examples)
INSERT INTO reserved_handles (handle, reserved_by_admin) VALUES 
('admin', true),
('support', true),
('help', true),
('root', true),
('system', true);