-- Add region column to copyright_policies table for region compliance
ALTER TABLE copyright_policies ADD COLUMN region VARCHAR(10) DEFAULT NULL;

-- Create index for region column
CREATE INDEX idx_copyright_policies_region ON copyright_policies(region);