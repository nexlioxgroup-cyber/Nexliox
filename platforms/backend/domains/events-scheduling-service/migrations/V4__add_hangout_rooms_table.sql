-- Migration: Add hangout rooms table
-- Date: 2025-12-31
-- Author: AI Assistant

-- Create hangout_rooms table
CREATE TABLE hangout_rooms (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    room_type VARCHAR(20) NOT NULL,
    status VARCHAR(20) NOT NULL DEFAULT 'draft',
    latitude DECIMAL(8, 6),
    longitude DECIMAL(9, 6),
    neighborhood_radius_km DECIMAL(6, 2),
    max_participants INTEGER NOT NULL DEFAULT 10,
    current_participants INTEGER NOT NULL DEFAULT 0,
    host_id UUID NOT NULL,
    event_id UUID,
    tags TEXT[] DEFAULT '{}',
    scheduled_start_time TIMESTAMP WITH TIME ZONE,
    scheduled_end_time TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    deleted_at TIMESTAMP WITH TIME ZONE
);

-- Create indexes for hangout_rooms table
CREATE INDEX idx_hangout_rooms_host_id ON hangout_rooms(host_id);
CREATE INDEX idx_hangout_rooms_status ON hangout_rooms(status);
CREATE INDEX idx_hangout_rooms_room_type ON hangout_rooms(room_type);
CREATE INDEX idx_hangout_rooms_event_id ON hangout_rooms(event_id);
CREATE INDEX idx_hangout_rooms_created_at ON hangout_rooms(created_at);
CREATE INDEX idx_hangout_rooms_deleted_at ON hangout_rooms(deleted_at) WHERE deleted_at IS NOT NULL;

-- Create index for location-based queries
CREATE INDEX idx_hangout_rooms_location ON hangout_rooms USING GIN (latitude, longitude) WHERE latitude IS NOT NULL AND longitude IS NOT NULL;

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create trigger to automatically update updated_at
CREATE TRIGGER update_hangout_rooms_updated_at BEFORE UPDATE ON hangout_rooms
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Comments for documentation
COMMENT ON TABLE hangout_rooms IS 'Stores neighborhood-based hangout rooms';
COMMENT ON COLUMN hangout_rooms.id IS 'Unique identifier for the hangout room';
COMMENT ON COLUMN hangout_rooms.name IS 'Name of the hangout room';
COMMENT ON COLUMN hangout_rooms.description IS 'Description of the hangout room';
COMMENT ON COLUMN hangout_rooms.room_type IS 'Type of hangout room (community, neighborhood, interest, event_based)';
COMMENT ON COLUMN hangout_rooms.status IS 'Current status of the hangout room';
COMMENT ON COLUMN hangout_rooms.latitude IS 'Latitude coordinate for neighborhood-based rooms';
COMMENT ON COLUMN hangout_rooms.longitude IS 'Longitude coordinate for neighborhood-based rooms';
COMMENT ON COLUMN hangout_rooms.neighborhood_radius_km IS 'Radius in kilometers for neighborhood targeting';
COMMENT ON COLUMN hangout_rooms.max_participants IS 'Maximum number of participants allowed';
COMMENT ON COLUMN hangout_rooms.current_participants IS 'Current number of participants';
COMMENT ON COLUMN hangout_rooms.host_id IS 'Reference to the user ID of the room host';
COMMENT ON COLUMN hangout_rooms.event_id IS 'Reference to the event ID if the room is event-based';
COMMENT ON COLUMN hangout_rooms.tags IS 'Tags associated with the hangout room';
COMMENT ON COLUMN hangout_rooms.scheduled_start_time IS 'Scheduled start time for the hangout';
COMMENT ON COLUMN hangout_rooms.scheduled_end_time IS 'Scheduled end time for the hangout';