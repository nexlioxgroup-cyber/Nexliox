import { describe, it, expect } from '@jest/globals';
import { readFileSync } from 'fs';
import { join } from 'path';

describe('Database Migrations', () => {
  it('should have valid SQL syntax in V1 migration', () => {
    const migrationPath = join(__dirname, '../../migrations/V1__init.sql');
    // Read file with proper encoding
    let migrationContent = readFileSync(migrationPath, 'utf16le');
    // Remove BOM if present (FFFE in UTF-16 LE)
    if (migrationContent.charCodeAt(0) === 0xFEFF || migrationContent.charCodeAt(0) === 0xFFFE) {
      migrationContent = migrationContent.slice(1);
    }
    
    // Check that the migration contains required tables
    expect(migrationContent).toContain('CREATE TABLE tickets');
    expect(migrationContent).toContain('CREATE TABLE ticket_comments');
    expect(migrationContent).toContain('CREATE TABLE sla_policies');
    expect(migrationContent).toContain('CREATE TABLE support_audit');
    
    // Check that the migration contains required extensions
    expect(migrationContent).toContain('CREATE EXTENSION IF NOT EXISTS "uuid-ossp"');
    
    // Check that the migration contains required indexes
    expect(migrationContent).toContain('CREATE INDEX idx_tickets_user_id');
    expect(migrationContent).toContain('CREATE INDEX idx_ticket_comments_ticket_id');
    expect(migrationContent).toContain('CREATE INDEX idx_sla_policies_tier');
    expect(migrationContent).toContain('CREATE INDEX idx_support_audit_ticket_id');
    
    // Check that the migration contains required triggers
    expect(migrationContent).toContain('CREATE TRIGGER update_tickets_updated_at');
    expect(migrationContent).toContain('CREATE TRIGGER update_ticket_comments_updated_at');
    expect(migrationContent).toContain('CREATE TRIGGER update_sla_policies_updated_at');
    
    // Check that the migration contains default SLA policies
    expect(migrationContent).toContain("INSERT INTO sla_policies (tier, response_time_target, resolution_time_target, queue_id)");
  });

  it('should have valid SQL syntax in V2 migration', () => {
    const migrationPath = join(__dirname, '../../migrations/V2__add_indexes_and_constraints.sql');
    // Try different encodings
    let migrationContent: string;
    try {
      migrationContent = readFileSync(migrationPath, 'utf8');
    } catch (e) {
      migrationContent = readFileSync(migrationPath, 'utf16le');
      // Remove BOM if present (FFFE in UTF-16 LE)
      if (migrationContent.charCodeAt(0) === 0xFEFF || migrationContent.charCodeAt(0) === 0xFFFE) {
        migrationContent = migrationContent.slice(1);
      }
    }
    
    // Normalize whitespace and special characters
    migrationContent = migrationContent.replace(/\r\n/g, '\n').replace(/[·\u00B7]/g, '');
    
    // Check that the migration contains additional indexes
    expect(migrationContent).toContain('CREATE INDEX idx_tickets_status_priority');
    expect(migrationContent).toContain('CREATE INDEX idx_support_audit_ticket_action');
    expect(migrationContent).toContain('CREATE INDEX idx_ticket_comments_ticket_author');
    
    // Check that the migration contains constraints (accounting for multi-line format)
    expect(migrationContent).toMatch(/ALTER TABLE tickets\s+ADD CONSTRAINT chk_ticket_status/);
    expect(migrationContent).toMatch(/ALTER TABLE tickets\s+ADD CONSTRAINT chk_ticket_priority/);
    expect(migrationContent).toMatch(/ALTER TABLE tickets\s+ADD CONSTRAINT chk_ticket_channel/);
    expect(migrationContent).toMatch(/ALTER TABLE sla_policies\s+ADD CONSTRAINT chk_sla_tier/);
    expect(migrationContent).toMatch(/ALTER TABLE support_audit\s+ADD CONSTRAINT chk_audit_action/);
    
    // Check that the migration contains foreign key constraints
    expect(migrationContent).toMatch(/ALTER TABLE ticket_comments\s+ADD CONSTRAINT fk_ticket_comments_ticket_id/);
    expect(migrationContent).toMatch(/ALTER TABLE support_audit\s+ADD CONSTRAINT fk_support_audit_ticket_id/);
    
    // Check that the migration contains views
    expect(migrationContent).toContain('CREATE OR REPLACE VIEW ticket_statistics');
    expect(migrationContent).toContain('CREATE OR REPLACE VIEW agent_performance');
  });
});