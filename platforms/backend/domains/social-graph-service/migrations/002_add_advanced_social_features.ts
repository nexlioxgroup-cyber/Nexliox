import { MigrationBuilder } from 'node-pg-migrate';

export async function up(pgm: MigrationBuilder): Promise<void> {
  // Create user_locations table for tracking user locations for local discovery
  pgm.createTable('user_locations', {
    id: {
      type: 'uuid',
      primaryKey: true,
      notNull: true,
      default: pgm.func('gen_random_uuid()')
    },
    user_id: {
      type: 'uuid',
      notNull: true
    },
    latitude: {
      type: 'double precision',
      notNull: true
    },
    longitude: {
      type: 'double precision',
      notNull: true
    },
    accuracy: {
      type: 'double precision', // Accuracy in meters
      notNull: false
    },
    location_type: {
      type: 'varchar(50)', // home, work, current, etc.
      notNull: false
    },
    last_updated: {
      type: 'timestamp',
      notNull: true,
      default: pgm.func('current_timestamp')
    },
    created_at: {
      type: 'timestamp',
      notNull: true,
      default: pgm.func('current_timestamp')
    }
  });

  // Add indexes for user_locations table
  pgm.createIndex('user_locations', ['user_id']);
  pgm.createIndex('user_locations', ['latitude', 'longitude']);
  pgm.createIndex('user_locations', ['last_updated']);

  // Create user_interests table for tracking user interests
  pgm.createTable('user_interests', {
    id: {
      type: 'uuid',
      primaryKey: true,
      notNull: true,
      default: pgm.func('gen_random_uuid()')
    },
    user_id: {
      type: 'uuid',
      notNull: true
    },
    interest: {
      type: 'varchar(100)',
      notNull: true
    },
    weight: {
      type: 'double precision', // How strong this interest is for the user
      notNull: true,
      default: 1.0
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

  // Add indexes for user_interests table
  pgm.createIndex('user_interests', ['user_id']);
  pgm.createIndex('user_interests', ['interest']);
  pgm.createIndex('user_interests', ['user_id', 'interest']);

  // Create activity_prompts table for storing activity suggestions
  pgm.createTable('activity_prompts', {
    id: {
      type: 'uuid',
      primaryKey: true,
      notNull: true,
      default: pgm.func('gen_random_uuid()')
    },
    title: {
      type: 'varchar(255)',
      notNull: true
    },
    description: {
      type: 'text',
      notNull: false
    },
    category: {
      type: 'varchar(100)',
      notNull: true
    },
    suggested_time: {
      type: 'varchar(50)', // e.g., "30 minutes"
      notNull: false
    },
    duration: {
      type: 'varchar(50)', // e.g., "20-40 minutes"
      notNull: false
    },
    relevance_score: {
      type: 'double precision',
      notNull: true,
      default: 0.5
    },
    is_active: {
      type: 'boolean',
      notNull: true,
      default: true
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

  // Add indexes for activity_prompts table
  pgm.createIndex('activity_prompts', ['category']);
  pgm.createIndex('activity_prompts', ['relevance_score']);
  pgm.createIndex('activity_prompts', ['is_active']);

  // Create meetup_suggestions table for storing meetup suggestions
  pgm.createTable('meetup_suggestions', {
    id: {
      type: 'uuid',
      primaryKey: true,
      notNull: true,
      default: pgm.func('gen_random_uuid()')
    },
    title: {
      type: 'varchar(255)',
      notNull: true
    },
    description: {
      type: 'text',
      notNull: false
    },
    latitude: {
      type: 'double precision',
      notNull: false
    },
    longitude: {
      type: 'double precision',
      notNull: false
    },
    location_name: {
      type: 'varchar(255)',
      notNull: false
    },
    time_suggestion: {
      type: 'timestamp',
      notNull: false
    },
    category: {
      type: 'varchar(100)',
      notNull: true
    },
    max_participants: {
      type: 'integer',
      notNull: true,
      default: 10
    },
    relevance_score: {
      type: 'double precision',
      notNull: true,
      default: 0.5
    },
    is_active: {
      type: 'boolean',
      notNull: true,
      default: true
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

  // Add indexes for meetup_suggestions table
  pgm.createIndex('meetup_suggestions', ['category']);
  pgm.createIndex('meetup_suggestions', ['latitude', 'longitude']);
  pgm.createIndex('meetup_suggestions', ['relevance_score']);
  pgm.createIndex('meetup_suggestions', ['is_active']);

  // Create user_interactions table for tracking user interactions (for AI/recommendation training)
  pgm.createTable('user_interactions', {
    id: {
      type: 'uuid',
      primaryKey: true,
      notNull: true,
      default: pgm.func('gen_random_uuid()')
    },
    from_user_id: {
      type: 'uuid',
      notNull: true
    },
    to_user_id: {
      type: 'uuid',
      notNull: true
    },
    interaction_type: {
      type: 'varchar(50)', // follow, like, message, activity_start, etc.
      notNull: true
    },
    context: {
      type: 'varchar(100)', // conversation_starters, meetup_suggestions, etc.
      notNull: false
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

  // Add indexes for user_interactions table
  pgm.createIndex('user_interactions', ['from_user_id']);
  pgm.createIndex('user_interactions', ['to_user_id']);
  pgm.createIndex('user_interactions', ['interaction_type']);
  pgm.createIndex('user_interactions', ['created_at']);
  pgm.createIndex('user_interactions', ['from_user_id', 'to_user_id']);
}

export async function down(pgm: MigrationBuilder): Promise<void> {
  pgm.dropTable('user_interactions');
  pgm.dropTable('meetup_suggestions');
  pgm.dropTable('activity_prompts');
  pgm.dropTable('user_interests');
  pgm.dropTable('user_locations');
}