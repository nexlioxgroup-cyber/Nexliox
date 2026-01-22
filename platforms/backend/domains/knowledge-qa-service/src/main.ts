import fastify from 'fastify';
import { bootstrap } from '@bootstrap/server';

export async function build() {
  const app = fastify({ logger: true });

  try {
    // Initialize the server
    await bootstrap(app);
    
    return app;
  } catch (err) {
    console.error('Failed to build Knowledge & Q/A Service:', err);
    throw err;
  }
}

async function main() {
  try {
    const app = await build();
    
    // Start the server
    const port = parseInt(process.env.NEXLIOX_KNOWLEDGE_QA_SERVICE_PORT || '3000', 10);
    const host = process.env.NEXLIOX_KNOWLEDGE_QA_SERVICE_HOST || 'localhost';
    
    await app.listen({ port, host });
    console.log(`Knowledge & Q/A Service listening on ${host}:${port}`);
  } catch (err) {
    console.error('Failed to start Knowledge & Q/A Service:', err);
    process.exit(1);
  }
}

// Only start the server if this file is being run directly
if (require.main === module) {
  main().catch(console.error);
}