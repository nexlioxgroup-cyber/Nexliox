-- Migration: 001_create_notification_archive_schema
-- Description: Create tables for archiving notifications from Firestore to PostgreSQL
-- Author: Notification Service Team
-- Date: 2024-01-15

-- Create schema for notification archive
CREATE SCHEMA IF NOT EXISTS notification_archive;

-- Create notifications archive table
CREATE TABLE IF NOT EXISTS notification_archive.notifications (
  id VARCHAR(255) PRIMARY KEY,
  user_id VARCHAR(255) NOT NULL,
  type VARCHAR(50) NOT NULL, -- 'push', 'email', 'sms'
  title VARCHAR(255) NOT NULL,
  content TEXT NOT NULL,
  status VARCHAR(50) NOT NULL, -- 'pending', 'sent', 'failed', 'read'
  priority INT DEFAULT 0,
  scheduled_at TIMESTAMP WITH TIME ZONE,
  sent_at TIMESTAMP WITH TIME ZONE,
  read_at TIMESTAMP WITH TIME ZONE,
  device_id VARCHAR(255),
  device_type VARCHAR(50), -- 'ios', 'android', 'web'
  metadata JSONB,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP,
  archived_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Create audit logs table for compliance
CREATE TABLE IF NOT EXISTS notification_archive.audit_logs (
  id VARCHAR(255) PRIMARY KEY,
  user_id VARCHAR(255) NOT NULL,
  action VARCHAR(100) NOT NULL, -- 'notification_created', 'notification_sent', etc.
  details TEXT,
  metadata JSONB,
  ip_address VARCHAR(45),
  user_agent VARCHAR(255),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Create notification ledger for analytics
CREATE TABLE IF NOT EXISTS notification_archive.notification_ledger (
  id VARCHAR(255) PRIMARY KEY,
  user_id VARCHAR(255) NOT NULL,
  notification_id VARCHAR(255),
  type VARCHAR(50) NOT NULL,
  status VARCHAR(50) NOT NULL,
  delivery_timestamp TIMESTAMP WITH TIME ZONE,
  provider VARCHAR(100), -- 'fcm', 'apns', 'sendgrid', 'twilio'
  provider_response JSONB,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- Create indexes for performance
CREATE INDEX idx_notifications_user_id ON notification_archive.notifications(user_id);
CREATE INDEX idx_notifications_created_at ON notification_archive.notifications(created_at DESC);
CREATE INDEX idx_notifications_status ON notification_archive.notifications(status);
CREATE INDEX idx_notifications_type ON notification_archive.notifications(type);
CREATE INDEX idx_audit_logs_user_id ON notification_archive.audit_logs(user_id);
CREATE INDEX idx_audit_logs_action ON notification_archive.audit_logs(action);
CREATE INDEX idx_audit_logs_created_at ON notification_archive.audit_logs(created_at DESC);
CREATE INDEX idx_ledger_user_id ON notification_archive.notification_ledger(user_id);
CREATE INDEX idx_ledger_created_at ON notification_archive.notification_ledger(created_at DESC);
CREATE INDEX idx_ledger_type ON notification_archive.notification_ledger(type);

-- Create partitioning for large tables (by month for created_at)
-- Note: Partitioning can be implemented after sufficient data accumulates

-- Create view for DSR compliance export
CREATE OR REPLACE VIEW notification_archive.user_data_export AS
  SELECT 
    user_id,
    json_build_object(
      'notifications', COALESCE(json_agg(DISTINCT jsonb_build_object(
        'id', n.id,
        'type', n.type,
        'title', n.title,
        'content', n.content,
        'status', n.status,
        'created_at', n.created_at,
        'read_at', n.read_at
      )), '[]'::json),
      'audit_logs', COALESCE(json_agg(DISTINCT jsonb_build_object(
        'action', a.action,
        'details', a.details,
        'created_at', a.created_at
      )), '[]'::json)
    ) AS user_data
  FROM notification_archive.notifications n
  FULL OUTER JOIN notification_archive.audit_logs a USING (user_id)
  GROUP BY user_id;

-- Create function to archive old notifications
CREATE OR REPLACE FUNCTION notification_archive.archive_old_notifications(days_old INT DEFAULT 30)
RETURNS TABLE(archived_count INT) AS $$
BEGIN
  RETURN QUERY
  SELECT COUNT(*)::INT FROM notification_archive.notifications
  WHERE created_at < CURRENT_TIMESTAMP - (days_old || ' days')::INTERVAL;
END;
$$ LANGUAGE plpgsql;

-- Create function to cleanup audit logs past retention period
CREATE OR REPLACE FUNCTION notification_archive.cleanup_audit_logs(retention_days INT DEFAULT 365)
RETURNS TABLE(deleted_count INT) AS $$
BEGIN
  DELETE FROM notification_archive.audit_logs
  WHERE created_at < CURRENT_TIMESTAMP - (retention_days || ' days')::INTERVAL;
  
  GET DIAGNOSTICS deleted_count = ROW_COUNT;
  RETURN QUERY SELECT deleted_count;
END;
$$ LANGUAGE plpgsql;

-- Create function for GDPR compliance - delete user data
CREATE OR REPLACE FUNCTION notification_archive.delete_user_data(p_user_id VARCHAR)
RETURNS TABLE(deleted_notifications INT, deleted_logs INT) AS $$
DECLARE
  v_deleted_notifications INT;
  v_deleted_logs INT;
BEGIN
  DELETE FROM notification_archive.notifications WHERE user_id = p_user_id;
  GET DIAGNOSTICS v_deleted_notifications = ROW_COUNT;
  
  DELETE FROM notification_archive.audit_logs WHERE user_id = p_user_id;
  GET DIAGNOSTICS v_deleted_logs = ROW_COUNT;
  
  RETURN QUERY SELECT v_deleted_notifications, v_deleted_logs;
END;
$$ LANGUAGE plpgsql;

-- Grant permissions
GRANT USAGE ON SCHEMA notification_archive TO app_user;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA notification_archive TO app_user;
GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA notification_archive TO app_user;

-- Create comments for documentation
COMMENT ON SCHEMA notification_archive IS 'Archive and compliance data for the notification service';
COMMENT ON TABLE notification_archive.notifications IS 'Archive of notifications older than 30 days, moved from Firestore';
COMMENT ON TABLE notification_archive.audit_logs IS 'Complete audit trail of all notification actions for compliance';
COMMENT ON TABLE notification_archive.notification_ledger IS 'Detailed ledger of notification delivery attempts and provider responses';
COMMENT ON VIEW notification_archive.user_data_export IS 'GDPR/CCPA compliant data export view for Data Subject Requests';
