-- Tables for A/B testing experiments

-- Experiments table
CREATE TABLE IF NOT EXISTS experiments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    description TEXT,
    enabled BOOLEAN NOT NULL DEFAULT false,
    start_date TIMESTAMP WITH TIME ZONE NOT NULL,
    end_date TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Experiment variants table
CREATE TABLE IF NOT EXISTS experiment_variants (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    experiment_id UUID NOT NULL REFERENCES experiments(id) ON DELETE CASCADE,
    name VARCHAR(255) NOT NULL,
    weight DECIMAL(5,4) NOT NULL DEFAULT 1.0, -- Weight for traffic allocation (0-1)
    config JSONB, -- Configuration for this variant
    created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- User experiment assignments table
CREATE TABLE IF NOT EXISTS user_experiment_assignments (
    user_id VARCHAR(255) NOT NULL,
    experiment_id UUID NOT NULL REFERENCES experiments(id) ON DELETE CASCADE,
    variant_id UUID NOT NULL REFERENCES experiment_variants(id) ON DELETE CASCADE,
    assigned_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (user_id, experiment_id)
);

-- Experiment results table
CREATE TABLE IF NOT EXISTS experiment_results (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    experiment_id UUID NOT NULL REFERENCES experiments(id) ON DELETE CASCADE,
    variant_id UUID NOT NULL REFERENCES experiment_variants(id) ON DELETE CASCADE,
    metric_name VARCHAR(255) NOT NULL,
    value DECIMAL(10,4) NOT NULL,
    timestamp TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for efficient querying
CREATE INDEX IF NOT EXISTS idx_experiments_name ON experiments(name);
CREATE INDEX IF NOT EXISTS idx_experiments_enabled ON experiments(enabled);
CREATE INDEX IF NOT EXISTS idx_experiments_dates ON experiments(start_date, end_date);
CREATE INDEX IF NOT EXISTS idx_experiment_variants_experiment_id ON experiment_variants(experiment_id);
CREATE INDEX IF NOT EXISTS idx_user_experiment_assignments_user_id ON user_experiment_assignments(user_id);
CREATE INDEX IF NOT EXISTS idx_user_experiment_assignments_experiment_id ON user_experiment_assignments(experiment_id);
CREATE INDEX IF NOT EXISTS idx_experiment_results_experiment_id ON experiment_results(experiment_id);
CREATE INDEX IF NOT EXISTS idx_experiment_results_variant_id ON experiment_results(variant_id);
CREATE INDEX IF NOT EXISTS idx_experiment_results_metric_name ON experiment_results(metric_name);
CREATE INDEX IF NOT EXISTS idx_experiment_results_timestamp ON experiment_results(timestamp);

-- Comments for documentation
COMMENT ON TABLE experiments IS 'A/B testing experiments';
COMMENT ON COLUMN experiments.id IS 'Unique identifier for the experiment';
COMMENT ON COLUMN experiments.name IS 'Name of the experiment';
COMMENT ON COLUMN experiments.description IS 'Description of the experiment';
COMMENT ON COLUMN experiments.enabled IS 'Whether the experiment is enabled';
COMMENT ON COLUMN experiments.start_date IS 'When the experiment starts';
COMMENT ON COLUMN experiments.end_date IS 'When the experiment ends (optional)';

COMMENT ON TABLE experiment_variants IS 'Variants for A/B testing experiments';
COMMENT ON COLUMN experiment_variants.id IS 'Unique identifier for the variant';
COMMENT ON COLUMN experiment_variants.experiment_id IS 'Reference to the experiment';
COMMENT ON COLUMN experiment_variants.name IS 'Name of the variant';
COMMENT ON COLUMN experiment_variants.weight IS 'Weight for traffic allocation (0-1)';
COMMENT ON COLUMN experiment_variants.config IS 'Configuration for this variant';

COMMENT ON TABLE user_experiment_assignments IS 'User assignments to experiment variants';
COMMENT ON COLUMN user_experiment_assignments.user_id IS 'User ID';
COMMENT ON COLUMN user_experiment_assignments.experiment_id IS 'Experiment ID';
COMMENT ON COLUMN user_experiment_assignments.variant_id IS 'Assigned variant ID';
COMMENT ON COLUMN user_experiment_assignments.assigned_at IS 'When the user was assigned';

COMMENT ON TABLE experiment_results IS 'Results from A/B testing experiments';
COMMENT ON COLUMN experiment_results.id IS 'Unique identifier for the result';
COMMENT ON COLUMN experiment_results.experiment_id IS 'Experiment ID';
COMMENT ON COLUMN experiment_results.variant_id IS 'Variant ID';
COMMENT ON COLUMN experiment_results.metric_name IS 'Name of the metric';
COMMENT ON COLUMN experiment_results.value IS 'Value of the metric';
COMMENT ON COLUMN experiment_results.timestamp IS 'When the result was recorded';