-- Add time-partitioning for ledger entries
-- Drop the old table and create a partitioned version

-- First, rename the existing table
ALTER TABLE ledger_entries RENAME TO ledger_entries_old;

-- Create the partitioned table
CREATE TABLE ledger_entries (
    id VARCHAR(255) NOT NULL,
    user_id VARCHAR(255) NOT NULL,
    type VARCHAR(10) NOT NULL CHECK (type IN ('debit', 'credit')),
    amount INTEGER NOT NULL,
    balance_after INTEGER NOT NULL,
    idempotency_token VARCHAR(255) NOT NULL UNIQUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) PARTITION BY RANGE (created_at);

-- Create partitions for different time periods
-- We'll create partitions for each year starting from 2020
CREATE TABLE ledger_entries_2020 PARTITION OF ledger_entries
    FOR VALUES FROM ('2020-01-01') TO ('2021-01-01');

CREATE TABLE ledger_entries_2021 PARTITION OF ledger_entries
    FOR VALUES FROM ('2021-01-01') TO ('2022-01-01');

CREATE TABLE ledger_entries_2022 PARTITION OF ledger_entries
    FOR VALUES FROM ('2022-01-01') TO ('2023-01-01');

CREATE TABLE ledger_entries_2023 PARTITION OF ledger_entries
    FOR VALUES FROM ('2023-01-01') TO ('2024-01-01');

CREATE TABLE ledger_entries_2024 PARTITION OF ledger_entries
    FOR VALUES FROM ('2024-01-01') TO ('2025-01-01');

CREATE TABLE ledger_entries_2025 PARTITION OF ledger_entries
    FOR VALUES FROM ('2025-01-01') TO ('2026-01-01');

CREATE TABLE ledger_entries_future PARTITION OF ledger_entries
    FOR VALUES FROM ('2026-01-01') TO (MAXVALUE);

-- Copy data from old table to new partitioned table
INSERT INTO ledger_entries SELECT * FROM ledger_entries_old;

-- Add primary key constraint to the partitioned table
ALTER TABLE ledger_entries ADD PRIMARY KEY (id);

-- Recreate indexes
CREATE INDEX idx_ledger_entries_user_id ON ledger_entries(user_id);
CREATE INDEX idx_ledger_entries_idempotency_token ON ledger_entries(idempotency_token);
CREATE INDEX idx_ledger_entries_created_at ON ledger_entries(created_at);

-- Drop the old table
DROP TABLE ledger_entries_old;