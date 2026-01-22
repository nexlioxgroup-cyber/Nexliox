import { bootstrap } from './bootstrap/server';

async function main() {
  try {
    const app = await bootstrap();
    await app.listen({ 
      port: parseInt(process.env.NEXLIOX_EVENTS_SCHEDULING_PORT || '3000'), 
      host: process.env.NEXLIOX_EVENTS_SCHEDULING_HOST || '0.0.0.0'
    });
    console.log(`Events & Scheduling service listening on port ${process.env.NEXLIOX_EVENTS_SCHEDULING_PORT || '3000'}`);
  } catch (error) {
    console.error('Failed to start Events & Scheduling service:', error);
    process.exit(1);
  }
}

main();