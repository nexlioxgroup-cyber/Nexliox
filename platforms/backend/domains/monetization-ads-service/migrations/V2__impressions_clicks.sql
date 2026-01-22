-- Migration: Add impressions and clicks tracking tables
-- Date: 2023-01-02
-- Author: Nexliox Engineering

-- Create impressions table
CREATE TABLE impressions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    auction_id UUID NOT NULL,
    campaign_id UUID NOT NULL REFERENCES campaigns(id),
    creative_id UUID NOT NULL REFERENCES creatives(id),
    user_id UUID NOT NULL,
    ad_placement_id UUID NOT NULL REFERENCES ad_placements(id),
    viewability_score DECIMAL(3, 2) NOT NULL CHECK (viewability_score >= 0 AND viewability_score <= 1),
    time_in_view INTEGER NOT NULL,
    viewport_width INTEGER NOT NULL,
    viewport_height INTEGER NOT NULL,
    screen_width INTEGER NOT NULL,
    screen_height INTEGER NOT NULL,
    context JSONB NOT NULL,
    metadata JSONB,
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create clicks table
CREATE TABLE clicks (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    impression_id UUID NOT NULL REFERENCES impressions(id),
    auction_id UUID NOT NULL,
    campaign_id UUID NOT NULL REFERENCES campaigns(id),
    creative_id UUID NOT NULL REFERENCES creatives(id),
    user_id UUID NOT NULL,
    ad_placement_id UUID NOT NULL REFERENCES ad_placements(id),
    context JSONB NOT NULL,
    coordinates JSONB NOT NULL,
    metadata JSONB,
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for impressions table
CREATE INDEX idx_impressions_auction_id ON impressions(auction_id);
CREATE INDEX idx_impressions_campaign_id ON impressions(campaign_id);
CREATE INDEX idx_impressions_creative_id ON impressions(creative_id);
CREATE INDEX idx_impressions_user_id ON impressions(user_id);
CREATE INDEX idx_impressions_ad_placement_id ON impressions(ad_placement_id);
CREATE INDEX idx_impressions_timestamp ON impressions(timestamp);

-- Create indexes for clicks table
CREATE INDEX idx_clicks_impression_id ON clicks(impression_id);
CREATE INDEX idx_clicks_auction_id ON clicks(auction_id);
CREATE INDEX idx_clicks_campaign_id ON clicks(campaign_id);
CREATE INDEX idx_clicks_creative_id ON clicks(creative_id);
CREATE INDEX idx_clicks_user_id ON clicks(user_id);
CREATE INDEX idx_clicks_ad_placement_id ON clicks(ad_placement_id);
CREATE INDEX idx_clicks_timestamp ON clicks(timestamp);