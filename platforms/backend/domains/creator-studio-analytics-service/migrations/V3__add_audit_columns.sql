-- Add audit columns to track who made changes

-- Add audit columns to creators table
ALTER TABLE creators 
ADD COLUMN created_by UUID,
ADD COLUMN updated_by UUID;

-- Add audit columns to schedules table
ALTER TABLE schedules 
ADD COLUMN created_by UUID,
ADD COLUMN updated_by UUID;

-- Add audit columns to payout_requests table
ALTER TABLE payout_requests 
ADD COLUMN created_by UUID,
ADD COLUMN updated_by UUID;

-- Add audit columns to creator_events table
ALTER TABLE creator_events 
ADD COLUMN created_by UUID;

-- Add comments for the new columns
COMMENT ON COLUMN creators.created_by IS 'User ID of the creator of the record';
COMMENT ON COLUMN creators.updated_by IS 'User ID of the last updater of the record';
COMMENT ON COLUMN schedules.created_by IS 'User ID of the creator of the record';
COMMENT ON COLUMN schedules.updated_by IS 'User ID of the last updater of the record';
COMMENT ON COLUMN payout_requests.created_by IS 'User ID of the creator of the record';
COMMENT ON COLUMN payout_requests.updated_by IS 'User ID of the last updater of the record';
COMMENT ON COLUMN creator_events.created_by IS 'User ID of the creator of the record';