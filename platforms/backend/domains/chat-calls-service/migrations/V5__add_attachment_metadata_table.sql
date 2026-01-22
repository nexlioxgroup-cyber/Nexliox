-- Add message_attachment_metadata table for attachment scanning status
CREATE TABLE message_attachment_metadata (
    message_attachment_id UUID PRIMARY KEY REFERENCES message_attachments(id) ON DELETE CASCADE,
    scan_status VARCHAR(20) NOT NULL DEFAULT 'pending', -- ENUM: 'pending', 'clean', 'infected', 'pending_review'
    scanned_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- Indexes for message_attachment_metadata
CREATE INDEX idx_message_attachment_metadata_status ON message_attachment_metadata(scan_status);
CREATE INDEX idx_message_attachment_metadata_scanned_at ON message_attachment_metadata(scanned_at);

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_message_attachment_metadata_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger for updated_at
CREATE TRIGGER update_message_attachment_metadata_updated_at
BEFORE UPDATE ON message_attachment_metadata
FOR EACH ROW
EXECUTE FUNCTION update_message_attachment_metadata_updated_at();