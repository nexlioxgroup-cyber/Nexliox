-- E-Commerce Service Database Schema
-- Version 2: Additional indexes and constraints for performance

-- Add composite indexes for common query patterns
CREATE INDEX idx_products_seller_category ON products(seller_id, category_id);
CREATE INDEX idx_orders_user_status ON orders(user_id, status);
CREATE INDEX idx_orders_product_status ON orders(product_id, status);
CREATE INDEX idx_inventory_locks_product_expires ON inventory_locks(product_id, expires_at);

-- Add check constraints for data integrity
ALTER TABLE products ADD CONSTRAINT chk_price_positive CHECK (price >= 0);
ALTER TABLE products ADD CONSTRAINT chk_inventory_non_negative CHECK (inventory_count >= 0);
ALTER TABLE products ADD CONSTRAINT chk_ai_moderation_score_range CHECK (ai_moderation_score >= 0 AND ai_moderation_score <= 1);

ALTER TABLE inventory_locks ADD CONSTRAINT chk_reserved_qty_positive CHECK (reserved_qty > 0);

ALTER TABLE orders ADD CONSTRAINT chk_qty_positive CHECK (qty > 0);
ALTER TABLE orders ADD CONSTRAINT chk_amount_positive CHECK (amount >= 0);

ALTER TABLE seller_profiles ADD CONSTRAINT chk_rating_range CHECK (rating >= 0 AND rating <= 5);

-- Add text search capabilities for products
ALTER TABLE products ADD COLUMN search_vector tsvector;
UPDATE products SET search_vector = 
    setweight(to_tsvector('english', coalesce(name, '')), 'A') ||
    setweight(to_tsvector('english', coalesce(description, '')), 'B');
CREATE INDEX idx_products_search_vector ON products USING GIN(search_vector);

-- Create function to update search vector
CREATE OR REPLACE FUNCTION update_product_search_vector()
RETURNS TRIGGER AS $$
BEGIN
    NEW.search_vector := 
        setweight(to_tsvector('english', coalesce(NEW.name, '')), 'A') ||
        setweight(to_tsvector('english', coalesce(NEW.description, '')), 'B');
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to update search vector on product changes
CREATE TRIGGER update_products_search_vector_trigger
    BEFORE INSERT OR UPDATE OF name, description ON products
    FOR EACH ROW EXECUTE FUNCTION update_product_search_vector();

-- Add audit trail for important tables
CREATE TABLE audit_log (
    id SERIAL PRIMARY KEY,
    table_name VARCHAR(50) NOT NULL,
    record_id VARCHAR(255) NOT NULL,
    action VARCHAR(10) NOT NULL,
    old_values JSONB,
    new_values JSONB,
    changed_by VARCHAR(255),
    changed_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_audit_log_table_name ON audit_log(table_name);
CREATE INDEX idx_audit_log_record_id ON audit_log(record_id);
CREATE INDEX idx_audit_log_action ON audit_log(action);
CREATE INDEX idx_audit_log_changed_at ON audit_log(changed_at);

-- Add comments for documentation
COMMENT ON INDEX idx_products_seller_category IS 'Index for queries filtering by seller and category';
COMMENT ON INDEX idx_orders_user_status IS 'Index for queries filtering by user and order status';
COMMENT ON INDEX idx_orders_product_status IS 'Index for queries filtering by product and order status';
COMMENT ON INDEX idx_inventory_locks_product_expires IS 'Index for queries filtering by product and expiration time';