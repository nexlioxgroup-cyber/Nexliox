-- Add new columns to templates table
ALTER TABLE templates ADD COLUMN name VARCHAR(255) NOT NULL DEFAULT 'Untitled Template';
ALTER TABLE templates ADD COLUMN description TEXT;
ALTER TABLE templates ADD COLUMN rating DECIMAL(3,2) DEFAULT 0.00;
ALTER TABLE templates ADD COLUMN rating_count INTEGER DEFAULT 0;
ALTER TABLE templates ADD COLUMN category VARCHAR(100);
ALTER TABLE templates ADD COLUMN tags JSONB;
ALTER TABLE templates ADD COLUMN updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW();

-- Create indexes for templates
CREATE INDEX idx_templates_name ON templates(name);
CREATE INDEX idx_templates_category ON templates(category);
CREATE INDEX idx_templates_rating ON templates(rating);
CREATE INDEX idx_templates_tags ON templates(tags);
CREATE INDEX idx_templates_updated_at ON templates(updated_at);