-- Add escrow table for escrow release mechanisms
CREATE TABLE escrows (
    id VARCHAR(255) PRIMARY KEY,
    payment_intent_id VARCHAR(255) NOT NULL,
    payer_id VARCHAR(255) NOT NULL,
    payee_id VARCHAR(255) NOT NULL,
    amount INTEGER NOT NULL,
    currency VARCHAR(3) NOT NULL,
    status VARCHAR(20) NOT NULL CHECK (status IN ('pending', 'released', 'refunded', 'disputed')),
    release_conditions JSONB NOT NULL DEFAULT '[]',
    dispute_id VARCHAR(255),
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    release_after TIMESTAMP
);

-- Indexes for escrows
CREATE INDEX idx_escrows_payment_intent_id ON escrows(payment_intent_id);
CREATE INDEX idx_escrows_payer_id ON escrows(payer_id);
CREATE INDEX idx_escrows_payee_id ON escrows(payee_id);
CREATE INDEX idx_escrows_status ON escrows(status);
CREATE INDEX idx_escrows_release_after ON escrows(release_after);
CREATE INDEX idx_escrows_created_at ON escrows(created_at);

-- Trigger to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_escrows_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_escrows_updated_at BEFORE UPDATE ON escrows
    FOR EACH ROW EXECUTE FUNCTION update_escrows_updated_at_column();