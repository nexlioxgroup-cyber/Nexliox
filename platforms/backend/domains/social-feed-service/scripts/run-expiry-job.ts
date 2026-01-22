/**
 * Social Feed Service Expiry Job Runner
 * 
 * This script runs background jobs for cleaning up expired social feed data,
 * temporary files, and other time-sensitive data.
 */

import { Pool } from 'pg';
import { loadAppConfig } from '../config/app-config';

async function runExpiryJob() {
  try {
    // Load application configuration
    const config = loadAppConfig();
    
    console.log('Starting social feed expiry job...');
    console.log(`Connecting to database: ${config.databaseUrl}`);
    
    // Create database connection pool
    const pool = new Pool({
      connectionString: config.databaseUrl,
      max: 10,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 2000,
    });
    
    // Process expired temporary posts (older than 24 hours)
    console.log('Processing expired temporary posts...');
    const expiredPostsResult = await pool.query(
      `DELETE FROM posts 
       WHERE visibility = 'temporary' 
       AND created_at < NOW() - INTERVAL '24 hours' 
       RETURNING id`
    );
    console.log(`Deleted ${expiredPostsResult.rowCount} expired temporary posts`);
    
    // Process expired feed items (older than 30 days)
    console.log('Processing expired feed items...');
    const expiredFeedItemsResult = await pool.query(
      `DELETE FROM feeds 
       WHERE updated_at < NOW() - INTERVAL '30 days' 
       RETURNING id`
    );
    console.log(`Deleted ${expiredFeedItemsResult.rowCount} expired feed items`);
    
    // Clear old analytics data (older than 90 days)
    console.log('Clearing old analytics data...');
    const oldAnalyticsResult = await pool.query(
      `DELETE FROM analytics_events 
       WHERE created_at < NOW() - INTERVAL '90 days' 
       RETURNING id`
    );
    console.log(`Deleted ${oldAnalyticsResult.rowCount} old analytics records`);
    
    // Purge deleted posts after retention period (older than 7 days)
    console.log('Purging deleted posts...');
    const purgedPostsResult = await pool.query(
      `DELETE FROM posts 
       WHERE deleted_at IS NOT NULL 
       AND deleted_at < NOW() - INTERVAL '7 days' 
       RETURNING id`
    );
    console.log(`Purged ${purgedPostsResult.rowCount} deleted posts`);
    
    // Close database connection
    await pool.end();
    
    console.log('Social feed expiry job completed successfully.');
    process.exit(0);
  } catch (error) {
    console.error('Social feed expiry job failed:', error);
    process.exit(1);
  }
}

// Run the job if this file is executed directly
if (require.main === module) {
  runExpiryJob();
}

export { runExpiryJob };