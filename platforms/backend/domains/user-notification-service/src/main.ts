import { bootstrap } from './bootstrap/server';

// Export the bootstrap function as buildApp for testing purposes
export { bootstrap as buildApp };

async function main() {
  try {
    const app = await bootstrap();
    await app.listen({ 
      port: parseInt(process.env.NEXLIOX_NOTIFICATION_PORT || '3000'), 
      host: process.env.NEXLIOX_NOTIFICATION_HOST || '0.0.0.0'
    });
    console.log(`User Notification service listening on port ${process.env.NEXLIOX_NOTIFICATION_PORT || '3000'}`);
  } catch (error) {
    console.error('Failed to start User Notification service:', error);
    process.exit(1);
  }
}

main();