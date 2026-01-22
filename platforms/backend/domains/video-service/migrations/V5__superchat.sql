-- Add SuperChat, Stickers, and Tips tables for monetization features

-- Create super_chats table
CREATE TABLE super_chats (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    video_id UUID NOT NULL REFERENCES videos(id) ON DELETE CASCADE,
    user_id UUID NOT NULL,
    amount NUMERIC(10,2) NOT NULL,
    currency VARCHAR(3) NOT NULL DEFAULT 'USD',
    message TEXT,
    is_sticker BOOLEAN NOT NULL DEFAULT false,
    sticker_id VARCHAR(100),
    payment_intent_id VARCHAR(100),
    status VARCHAR(20) NOT NULL DEFAULT 'completed',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create tips table
CREATE TABLE tips (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    video_id UUID NOT NULL REFERENCES videos(id) ON DELETE CASCADE,
    from_user_id UUID NOT NULL,
    to_user_id UUID NOT NULL,
    amount NUMERIC(10,2) NOT NULL,
    currency VARCHAR(3) NOT NULL DEFAULT 'USD',
    message TEXT,
    payment_intent_id VARCHAR(100),
    status VARCHAR(20) NOT NULL DEFAULT 'completed',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for super_chats table
CREATE INDEX idx_super_chats_video_id ON super_chats(video_id);
CREATE INDEX idx_super_chats_user_id ON super_chats(user_id);
CREATE INDEX idx_super_chats_created_at ON super_chats(created_at);
CREATE INDEX idx_super_chats_status ON super_chats(status);

-- Create indexes for tips table
CREATE INDEX idx_tips_video_id ON tips(video_id);
CREATE INDEX idx_tips_from_user_id ON tips(from_user_id);
CREATE INDEX idx_tips_to_user_id ON tips(to_user_id);
CREATE INDEX idx_tips_created_at ON tips(created_at);
CREATE INDEX idx_tips_status ON tips(status);

-- Create trigger to automatically update updated_at timestamp
CREATE TRIGGER update_super_chats_updated_at BEFORE UPDATE ON super_chats
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_tips_updated_at BEFORE UPDATE ON tips
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();