-- Add risk_level column to payouts table
ALTER TABLE payouts ADD COLUMN risk_level VARCHAR(10) NOT NULL DEFAULT 'low' CHECK (risk_level IN ('low', 'high'));

-- Add index for risk_level
CREATE INDEX idx_payouts_risk_level ON payouts(risk_level);