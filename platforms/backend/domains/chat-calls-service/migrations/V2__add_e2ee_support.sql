-- Add E2EE support to conversations and messages tables

-- Add E2EE fields to conversations table
ALTER TABLE conversations 
ADD COLUMN e2ee_enabled BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN e2ee_public_key TEXT,
ADD COLUMN e2ee_key_signature TEXT;

-- Add E2EE fields to messages table
ALTER TABLE messages 
ADD COLUMN is_encrypted BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN encryption_key_id TEXT,
ADD COLUMN encrypted_content TEXT;

-- Add indexes for E2EE fields
CREATE INDEX idx_conversations_e2ee_enabled ON conversations(e2ee_enabled);
CREATE INDEX idx_messages_is_encrypted ON messages(is_encrypted);
CREATE INDEX idx_messages_encryption_key_id ON messages(encryption_key_id);