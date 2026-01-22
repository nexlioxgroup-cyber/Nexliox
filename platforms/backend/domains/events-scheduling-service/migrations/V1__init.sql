-- Migration: Initial schema setup for Events & Scheduling Service
-- Date: 2025-11-01
-- Author: Nexliox Engineering

-- Create extension for UUID generation
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create events table
CREATE TABLE events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title VARCHAR(255) NOT NULL,
    description TEXT,
    is_paid BOOLEAN NOT NULL DEFAULT FALSE,
    recurrence_spec TEXT,
    host_id UUID NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'draft',
    event_type VARCHAR(20) NOT NULL DEFAULT 'public',
    location VARCHAR(255),
    start_time TIMESTAMP WITH TIME ZONE NOT NULL,
    end_time TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE
);

-- Create indexes for events table
CREATE INDEX idx_events_host_id ON events(host_id);
CREATE INDEX idx_events_status ON events(status);
CREATE INDEX idx_events_event_type ON events(event_type);
CREATE INDEX idx_events_start_time ON events(start_time);
CREATE INDEX idx_events_deleted_at ON events(deleted_at) WHERE deleted_at IS NOT NULL;

-- Create rsvps table
CREATE TABLE rsvps (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_id UUID NOT NULL REFERENCES events(id),
    user_id UUID NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'pending',
    expires_at TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for rsvps table
CREATE INDEX idx_rsvps_event_id ON rsvps(event_id);
CREATE INDEX idx_rsvps_user_id ON rsvps(user_id);
CREATE INDEX idx_rsvps_status ON rsvps(status);
CREATE INDEX idx_rsvps_expires_at ON rsvps(expires_at);

-- Create tickets table
CREATE TABLE tickets (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_id UUID NOT NULL REFERENCES events(id),
    ticket_ref VARCHAR(255) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'pending',
    owner_id UUID NOT NULL,
    price DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    currency VARCHAR(3) NOT NULL DEFAULT 'USD',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for tickets table
CREATE INDEX idx_tickets_event_id ON tickets(event_id);
CREATE INDEX idx_tickets_owner_id ON tickets(owner_id);
CREATE INDEX idx_tickets_status ON tickets(status);
CREATE INDEX idx_tickets_ticket_ref ON tickets(ticket_ref);

-- Create scheduled_jobs table
CREATE TABLE scheduled_jobs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    spec JSONB NOT NULL,
    idempotency_token VARCHAR(255) NOT NULL UNIQUE,
    status VARCHAR(20) NOT NULL DEFAULT 'pending',
    result JSONB,
    scheduled_at TIMESTAMP WITH TIME ZONE NOT NULL,
    executed_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for scheduled_jobs table
CREATE INDEX idx_scheduled_jobs_idempotency_token ON scheduled_jobs(idempotency_token);
CREATE INDEX idx_scheduled_jobs_status ON scheduled_jobs(status);
CREATE INDEX idx_scheduled_jobs_scheduled_at ON scheduled_jobs(scheduled_at);

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create triggers to automatically update updated_at
CREATE TRIGGER update_events_updated_at BEFORE UPDATE ON events
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_rsvps_updated_at BEFORE UPDATE ON rsvps
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_tickets_updated_at BEFORE UPDATE ON tickets
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_scheduled_jobs_updated_at BEFORE UPDATE ON scheduled_jobs
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Comments for documentation
COMMENT ON TABLE events IS 'Stores event information';
COMMENT ON COLUMN events.id IS 'Unique identifier for the event';
COMMENT ON COLUMN events.title IS 'Event title';
COMMENT ON COLUMN events.description IS 'Event description';
COMMENT ON COLUMN events.is_paid IS 'Whether the event requires payment';
COMMENT ON COLUMN events.recurrence_spec IS 'iCal RRULE format for recurring events';
COMMENT ON COLUMN events.host_id IS 'Reference to the user ID of the event host';
COMMENT ON COLUMN events.status IS 'Current status of the event';
COMMENT ON COLUMN events.event_type IS 'Type of event (public, private, community)';
COMMENT ON COLUMN events.location IS 'Event location';
COMMENT ON COLUMN events.start_time IS 'Event start time';
COMMENT ON COLUMN events.end_time IS 'Event end time';

COMMENT ON TABLE rsvps IS 'Stores RSVP information for events';
COMMENT ON COLUMN rsvps.id IS 'Unique identifier for the RSVP';
COMMENT ON COLUMN rsvps.event_id IS 'Reference to the event';
COMMENT ON COLUMN rsvps.user_id IS 'Reference to the user who RSVPed';
COMMENT ON COLUMN rsvps.status IS 'Current status of the RSVP';
COMMENT ON COLUMN rsvps.expires_at IS 'Expiration time for the RSVP';

COMMENT ON TABLE tickets IS 'Stores ticket information for paid events';
COMMENT ON COLUMN tickets.id IS 'Unique identifier for the ticket';
COMMENT ON COLUMN tickets.event_id IS 'Reference to the event';
COMMENT ON COLUMN tickets.ticket_ref IS 'Reference to the ticket in the payment system';
COMMENT ON COLUMN tickets.status IS 'Current status of the ticket';
COMMENT ON COLUMN tickets.owner_id IS 'Reference to the user who owns the ticket';
COMMENT ON COLUMN tickets.price IS 'Price of the ticket';
COMMENT ON COLUMN tickets.currency IS 'Currency of the ticket price';

COMMENT ON TABLE scheduled_jobs IS 'Stores scheduled job information';
COMMENT ON COLUMN scheduled_jobs.id IS 'Unique identifier for the scheduled job';
COMMENT ON COLUMN scheduled_jobs.spec IS 'Job specification in JSON format';
COMMENT ON COLUMN scheduled_jobs.idempotency_token IS 'Unique token to ensure idempotency';
COMMENT ON COLUMN scheduled_jobs.status IS 'Current status of the job';
COMMENT ON COLUMN scheduled_jobs.result IS 'Result of the job execution';
COMMENT ON COLUMN scheduled_jobs.scheduled_at IS 'Time when the job is scheduled to run';
COMMENT ON COLUMN scheduled_jobs.executed_at IS 'Time when the job was executed';