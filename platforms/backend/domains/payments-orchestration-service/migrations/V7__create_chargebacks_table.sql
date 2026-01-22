-- Create chargebacks table
CREATE TABLE IF NOT EXISTS chargebacks (
    id VARCHAR(255) PRIMARY KEY,
    user_id VARCHAR(255) NOT NULL,
    payment_intent_id VARCHAR(255) NOT NULL,
    dispute_id VARCHAR(255) NOT NULL,
    amount BIGINT NOT NULL,
    currency VARCHAR(10) NOT NULL,
    reason TEXT NOT NULL,
    status VARCHAR(50) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_chargebacks_user_id ON chargebacks(user_id);
CREATE INDEX IF NOT EXISTS idx_chargebacks_payment_intent_id ON chargebacks(payment_intent_id);
CREATE INDEX IF NOT EXISTS idx_chargebacks_dispute_id ON chargebacks(dispute_id);
CREATE INDEX IF NOT EXISTS idx_chargebacks_status ON chargebacks(status);
CREATE INDEX IF NOT EXISTS idx_chargebacks_created_at ON chargebacks(created_at);
CREATE INDEX IF NOT EXISTS idx_chargebacks_updated_at ON chargebacks(updated_at);

-- Create a composite index for user chargeback rate calculations
CREATE INDEX IF NOT EXISTS idx_chargebacks_user_status_created ON chargebacks(user_id, status, created_at);