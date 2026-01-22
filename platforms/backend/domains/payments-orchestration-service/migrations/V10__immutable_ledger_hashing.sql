-- Add cryptographic hashing for immutable ledger pattern

-- Add hash and previous_hash columns to ledger_entries table
ALTER TABLE ledger_entries ADD COLUMN hash VARCHAR(255);
ALTER TABLE ledger_entries ADD COLUMN previous_hash VARCHAR(255);

-- Add indexes for hash columns to improve verification performance
CREATE INDEX idx_ledger_entries_hash ON ledger_entries(hash);
CREATE INDEX idx_ledger_entries_previous_hash ON ledger_entries(previous_hash);

-- For existing entries, we'll set a default hash value
-- In a production environment, you would want to compute actual hashes
UPDATE ledger_entries SET hash = 'legacy_entry_' || id WHERE hash IS NULL;