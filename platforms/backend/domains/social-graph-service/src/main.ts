import { bootstrap } from './bootstrap/server';

async function main() {
  try {
    const app = await bootstrap();
    await app.listen({ 
      port: parseInt(process.env.PORT || '3003'), 
      host: process.env.HOST || '0.0.0.0'
    });
    console.log(`Social Graph service listening on port ${process.env.PORT || '3003'}`);
  } catch (error) {
    console.error('Failed to start Social Graph service:', error);
    process.exit(1);
  }
}

main();
