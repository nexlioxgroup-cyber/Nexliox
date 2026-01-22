-- Add offline_messages table for offline message delivery
CREATE TABLE offline_messages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL,
    conversation_id UUID NOT NULL REFERENCES conversations(id) ON DELETE CASCADE,
    message_id UUID NOT NULL REFERENCES messages(id) ON DELETE CASCADE,
    status VARCHAR(20) NOT NULL DEFAULT 'pending', -- ENUM: 'pending', 'delivered', 'failed'
    retry_count INTEGER NOT NULL DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    delivered_at TIMESTAMP WITH TIME ZONE,
    last_attempt_at TIMESTAMP WITH TIME ZONE
);

-- Indexes for offline_messages
CREATE INDEX idx_offline_messages_user_id ON offline_messages(user_id);
CREATE INDEX idx_offline_messages_conversation_id ON offline_messages(conversation_id);
CREATE INDEX idx_offline_messages_status ON offline_messages(status);
CREATE INDEX idx_offline_messages_created_at ON offline_messages(created_at);
CREATE INDEX idx_offline_messages_delivered_at ON offline_messages(delivered_at);