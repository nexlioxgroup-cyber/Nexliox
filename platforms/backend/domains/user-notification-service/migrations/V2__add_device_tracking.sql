-- Migration: Add device tracking to notifications table
-- Date: 2025-11-01
-- Author: Nexliox Engineering

-- Add device_id column to notifications table
ALTER TABLE notifications 
ADD COLUMN device_id VARCHAR(255);

-- Add device_type column to notifications table
ALTER TABLE notifications 
ADD COLUMN device_type VARCHAR(50);

-- Add index for device_id
CREATE INDEX idx_notifications_device_id ON notifications(device_id);

-- Add index for device_type
CREATE INDEX idx_notifications_device_type ON notifications(device_type);

-- Add composite index for user_id and device_id
CREATE INDEX idx_notifications_user_device ON notifications(user_id, device_id);