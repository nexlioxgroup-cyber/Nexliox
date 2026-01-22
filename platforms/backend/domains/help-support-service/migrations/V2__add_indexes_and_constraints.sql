-- Migration: Add additional indexes and constraints for performance
-- Date: 2023-01-02
-- Author: Nexliox Engineering

-- Add composite indexes for common query patterns
CREATE INDEX idx_tickets_status_priority ON tickets(status, priority);
CREATE INDEX idx_tickets_assignee_status ON tickets(assignee_id, status);
CREATE INDEX idx_tickets_user_status ON tickets(user_id, status);
CREATE INDEX idx_tickets_channel_status ON tickets(channel_id, status);

-- Add indexes for audit table query patterns
CREATE INDEX idx_support_audit_ticket_action ON support_audit(ticket_id, action);
CREATE INDEX idx_support_audit_actor_action ON support_audit(actor_id, action);
CREATE INDEX idx_support_audit_timestamp_action ON support_audit(timestamp, action);

-- Add indexes for comment query patterns
CREATE INDEX idx_ticket_comments_ticket_author ON ticket_comments(ticket_id, author_id);
CREATE INDEX idx_ticket_comments_created_updated ON ticket_comments(created_at, updated_at);

-- Add constraints to ensure data integrity
ALTER TABLE tickets 
ADD CONSTRAINT chk_ticket_status 
CHECK (status IN ('open', 'in_progress', 'resolved', 'closed', 'escalated'));

ALTER TABLE tickets 
ADD CONSTRAINT chk_ticket_priority 
CHECK (priority IN ('low', 'medium', 'high', 'urgent'));

ALTER TABLE tickets 
ADD CONSTRAINT chk_ticket_channel 
CHECK (channel_id IN ('in_app', 'email', 'phone', 'chat'));

ALTER TABLE sla_policies 
ADD CONSTRAINT chk_sla_tier 
CHECK (tier IN ('standard', 'premium', 'vip'));

ALTER TABLE support_audit 
ADD CONSTRAINT chk_audit_action 
CHECK (action IN (
    'ticket.created', 
    'ticket.updated', 
    'ticket.escalated', 
    'ticket.closed', 
    'comment.added', 
    'assignment.changed', 
    'priority.changed', 
    'status.changed'
));

-- Add foreign key constraints if not already present
ALTER TABLE ticket_comments 
ADD CONSTRAINT fk_ticket_comments_ticket_id 
FOREIGN KEY (ticket_id) REFERENCES tickets(id) ON DELETE CASCADE;

ALTER TABLE support_audit 
ADD CONSTRAINT fk_support_audit_ticket_id 
FOREIGN KEY (ticket_id) REFERENCES tickets(id) ON DELETE CASCADE;

-- Create a view for ticket statistics
CREATE OR REPLACE VIEW ticket_statistics AS
SELECT 
    status,
    priority,
    channel_id,
    COUNT(*) as count,
    AVG(EXTRACT(EPOCH FROM (closed_at - created_at))/3600) as avg_resolution_hours
FROM tickets 
WHERE closed_at IS NOT NULL
GROUP BY status, priority, channel_id;

-- Create a view for agent performance
CREATE OR REPLACE VIEW agent_performance AS
SELECT 
    assignee_id,
    COUNT(*) as tickets_assigned,
    COUNT(CASE WHEN status = 'closed' THEN 1 END) as tickets_closed,
    AVG(EXTRACT(EPOCH FROM (closed_at - created_at))/3600) as avg_resolution_hours
FROM tickets 
WHERE assignee_id IS NOT NULL
GROUP BY assignee_id;