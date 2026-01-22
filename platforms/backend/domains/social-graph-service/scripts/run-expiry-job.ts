import { Pool } from 'pg';
import { PostgreSQLFollowRequestRepository } from '../src/infrastructure/repositories/PostgreSQLFollowRequestRepository';
import { FollowRequestExpiryJob } from '../src/background-jobs/FollowRequestExpiryJob';

async function runExpiryJob() {
  // Get database configuration from environment
  const dbPool = new Pool({
    connectionString: process.env.DATABASE_URL,
    max: parseInt(process.env.DATABASE_POOL_SIZE || '10'),
    ssl: process.env.DATABASE_SSL === 'true' ? { rejectUnauthorized: false } : false,
  });

  try {
    // Initialize repository and job
    const followRequestRepository = new PostgreSQLFollowRequestRepository(dbPool);
    const expiryJob = new FollowRequestExpiryJob(followRequestRepository);

    // Run the job
    await expiryJob.run();

    console.log('Follow request expiry job completed successfully');
  } catch (error) {
    console.error('Error running follow request expiry job:', error);
    process.exit(1);
  } finally {
    await dbPool.end();
  }
}

runExpiryJob();