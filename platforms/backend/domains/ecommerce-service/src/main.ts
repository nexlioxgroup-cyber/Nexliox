// Load environment variables first, before importing any other modules
import dotenv from 'dotenv';
dotenv.config();

// Now import other modules after environment variables are loaded
import { bootstrap } from './bootstrap/server';

/**
 * Main entry point for the E-Commerce Service
 */
async function main() {
  try {
    const app = await bootstrap();
    
    const port = parseInt(process.env.PORT || '3000', 10);
    const host = process.env.HOST || '0.0.0.0';
    
    await app.listen({ port, host });
    console.log(`E-Commerce Service listening on ${host}:${port}`);
  } catch (error) {
    console.error('Failed to start E-Commerce Service:', error);
    process.exit(1);
  }
}

// Handle graceful shutdown
process.on('SIGINT', async () => {
  console.log('Received SIGINT. Shutting down gracefully...');
  process.exit(0);
});

process.on('SIGTERM', async () => {
  console.log('Received SIGTERM. Shutting down gracefully...');
  process.exit(0);
});

main();