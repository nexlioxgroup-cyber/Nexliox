import { bootstrap } from './bootstrap/server';

async function main() {
  try {
    const app = await bootstrap();
    await app.listen({ 
      port: parseInt(process.env.PORT || '3002'), 
      host: process.env.HOST || '0.0.0.0'
    });
    console.log(`Social Feed service listening on port ${process.env.PORT || '3002'}`);
  } catch (error) {
    console.error('Failed to start Social Feed service:', error);
    process.exit(1);
  }
}

main();