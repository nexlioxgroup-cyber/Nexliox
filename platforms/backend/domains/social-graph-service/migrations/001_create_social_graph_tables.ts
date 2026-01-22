import { MigrationBuilder } from 'node-pg-migrate';

export async function up(pgm: MigrationBuilder): Promise<void> {
  // Create edges table
  pgm.createTable('edges', {
    id: {
      type: 'uuid',
      primaryKey: true,
      notNull: true
    },
    from_user_id: {
      type: 'uuid',
      notNull: true
    },
    to_user_id: {
      type: 'uuid',
      notNull: true
    },
    type: {
      type: 'varchar(20)',
      notNull: true
    },
    metadata: {
      type: 'jsonb',
      notNull: false
    },
    created_at: {
      type: 'timestamp',
      notNull: true,
      default: pgm.func('current_timestamp')
    },
    updated_at: {
      type: 'timestamp',
      notNull: true,
      default: pgm.func('current_timestamp')
    }
  });

  // Add indexes
  pgm.createIndex('edges', ['from_user_id', 'type']);
  pgm.createIndex('edges', ['to_user_id', 'type']);
  pgm.createIndex('edges', ['from_user_id', 'to_user_id']);

  // Create follow_requests table
  pgm.createTable('follow_requests', {
    id: {
      type: 'uuid',
      primaryKey: true,
      notNull: true
    },
    from_user_id: {
      type: 'uuid',
      notNull: true
    },
    to_user_id: {
      type: 'uuid',
      notNull: true
    },
    status: {
      type: 'varchar(20)',
      notNull: true
    },
    expires_at: {
      type: 'timestamp',
      notNull: false
    },
    created_at: {
      type: 'timestamp',
      notNull: true,
      default: pgm.func('current_timestamp')
    },
    updated_at: {
      type: 'timestamp',
      notNull: true,
      default: pgm.func('current_timestamp')
    }
  });

  // Add indexes
  pgm.createIndex('follow_requests', ['from_user_id']);
  pgm.createIndex('follow_requests', ['to_user_id']);
  pgm.createIndex('follow_requests', ['status']);

  // Create counters table
  pgm.createTable('counters', {
    user_id: {
      type: 'uuid',
      primaryKey: true,
      notNull: true
    },
    followers_count: {
      type: 'integer',
      notNull: true,
      default: 0
    },
    following_count: {
      type: 'integer',
      notNull: true,
      default: 0
    },
    blocked_count: {
      type: 'integer',
      notNull: true,
      default: 0
    },
    updated_at: {
      type: 'timestamp',
      notNull: true,
      default: pgm.func('current_timestamp')
    }
  });

  // Create edge_audit table
  pgm.createTable('edge_audit', {
    id: {
      type: 'uuid',
      primaryKey: true,
      notNull: true
    },
    from_user_id: {
      type: 'uuid',
      notNull: true
    },
    to_user_id: {
      type: 'uuid',
      notNull: true
    },
    action: {
      type: 'varchar(20)',
      notNull: true
    },
    metadata: {
      type: 'jsonb',
      notNull: false
    },
    created_at: {
      type: 'timestamp',
      notNull: true,
      default: pgm.func('current_timestamp')
    }
  });

  // Add indexes
  pgm.createIndex('edge_audit', ['from_user_id']);
  pgm.createIndex('edge_audit', ['to_user_id']);
  pgm.createIndex('edge_audit', ['action']);
  pgm.createIndex('edge_audit', ['created_at']);
}

export async function down(pgm: MigrationBuilder): Promise<void> {
  pgm.dropTable('edge_audit');
  pgm.dropTable('counters');
  pgm.dropTable('follow_requests');
  pgm.dropTable('edges');
}