-- Migration to add advanced comment features

-- Add columns for advanced comment UX
ALTER TABLE comments 
ADD COLUMN like_reason TEXT,
ADD COLUMN dislike_reason TEXT,
ADD COLUMN opinion TEXT,
ADD COLUMN like_reasons_count INTEGER NOT NULL DEFAULT 0,
ADD COLUMN dislike_reasons_count INTEGER NOT NULL DEFAULT 0,
ADD COLUMN opinions_count INTEGER NOT NULL DEFAULT 0;

-- Create indexes for the new columns
CREATE INDEX idx_comments_like_reason ON comments(like_reason);
CREATE INDEX idx_comments_dislike_reason ON comments(dislike_reason);
CREATE INDEX idx_comments_opinion ON comments(opinion);

-- Function to update advanced comment counts
CREATE OR REPLACE FUNCTION update_advanced_comment_counts()
RETURNS TRIGGER AS $$
BEGIN
    IF TG_OP = 'INSERT' THEN
        -- Update counts based on which field is populated
        IF NEW.like_reason IS NOT NULL THEN
            UPDATE comments SET like_reasons_count = like_reasons_count + 1 WHERE id = NEW.id;
        END IF;
        
        IF NEW.dislike_reason IS NOT NULL THEN
            UPDATE comments SET dislike_reasons_count = dislike_reasons_count + 1 WHERE id = NEW.id;
        END IF;
        
        IF NEW.opinion IS NOT NULL THEN
            UPDATE comments SET opinions_count = opinions_count + 1 WHERE id = NEW.id;
        END IF;
    ELSIF TG_OP = 'UPDATE' THEN
        -- Handle updates to the fields
        -- Like reason changes
        IF OLD.like_reason IS DISTINCT FROM NEW.like_reason THEN
            IF OLD.like_reason IS NOT NULL THEN
                UPDATE comments SET like_reasons_count = like_reasons_count - 1 WHERE id = NEW.id AND like_reasons_count > 0;
            END IF;
            IF NEW.like_reason IS NOT NULL THEN
                UPDATE comments SET like_reasons_count = like_reasons_count + 1 WHERE id = NEW.id;
            END IF;
        END IF;
        
        -- Dislike reason changes
        IF OLD.dislike_reason IS DISTINCT FROM NEW.dislike_reason THEN
            IF OLD.dislike_reason IS NOT NULL THEN
                UPDATE comments SET dislike_reasons_count = dislike_reasons_count - 1 WHERE id = NEW.id AND dislike_reasons_count > 0;
            END IF;
            IF NEW.dislike_reason IS NOT NULL THEN
                UPDATE comments SET dislike_reasons_count = dislike_reasons_count + 1 WHERE id = NEW.id;
            END IF;
        END IF;
        
        -- Opinion changes
        IF OLD.opinion IS DISTINCT FROM NEW.opinion THEN
            IF OLD.opinion IS NOT NULL THEN
                UPDATE comments SET opinions_count = opinions_count - 1 WHERE id = NEW.id AND opinions_count > 0;
            END IF;
            IF NEW.opinion IS NOT NULL THEN
                UPDATE comments SET opinions_count = opinions_count + 1 WHERE id = NEW.id;
            END IF;
        END IF;
    ELSIF TG_OP = 'DELETE' THEN
        -- Decrement counts when deleting
        IF OLD.like_reason IS NOT NULL THEN
            UPDATE comments SET like_reasons_count = like_reasons_count - 1 WHERE id = OLD.id AND like_reasons_count > 0;
        END IF;
        
        IF OLD.dislike_reason IS NOT NULL THEN
            UPDATE comments SET dislike_reasons_count = dislike_reasons_count - 1 WHERE id = OLD.id AND dislike_reasons_count > 0;
        END IF;
        
        IF OLD.opinion IS NOT NULL THEN
            UPDATE comments SET opinions_count = opinions_count - 1 WHERE id = OLD.id AND opinions_count > 0;
        END IF;
    END IF;
    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

-- Trigger for advanced comment counts
CREATE TRIGGER update_advanced_comment_counts_trigger
AFTER INSERT OR UPDATE OR DELETE ON comments
FOR EACH ROW
EXECUTE FUNCTION update_advanced_comment_counts();