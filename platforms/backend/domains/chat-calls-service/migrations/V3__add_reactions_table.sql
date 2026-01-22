-- Add reactions table for message reactions
CREATE TABLE message_reactions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    message_id UUID NOT NULL REFERENCES messages(id) ON DELETE CASCADE,
    user_id UUID NOT NULL,
    reaction_type VARCHAR(50) NOT NULL, -- e.g., 'like', 'love', 'laugh', 'sad', 'angry', etc.
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- Indexes for message_reactions
CREATE INDEX idx_message_reactions_message_id ON message_reactions(message_id);
CREATE INDEX idx_message_reactions_user_id ON message_reactions(user_id);
CREATE INDEX idx_message_reactions_reaction_type ON message_reactions(reaction_type);
CREATE INDEX idx_message_reactions_created_at ON message_reactions(created_at);

-- Add updated_at trigger for message_reactions
CREATE TRIGGER update_message_reactions_updated_at
BEFORE UPDATE ON message_reactions
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();