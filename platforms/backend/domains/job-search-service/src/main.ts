import { bootstrap } from './bootstrap/server';

export async function build() {
  const app = await bootstrap();
  return app;
}

async function main() {
  try {
    const app = await build();
    
    // Start the server
    const port = parseInt(process.env.NEXLIOX_JOB_SEARCH_PORT || '3000', 10);
    const host = process.env.NEXLIOX_JOB_SEARCH_HOST || 'localhost';
    
    await app.listen({ port, host });
    console.log(`Job Search Service listening on ${host}:${port}`);
  } catch (err) {
    console.error('Failed to start Job Search Service:', err);
    process.exit(1);
  }
}

// Only start the server if this file is being run directly
if (require.main === module) {
  main().catch(console.error);
}