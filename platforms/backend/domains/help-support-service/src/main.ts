import { bootstrap } from './bootstrap/app';

async function main() {
  try {
    const app = await bootstrap();
    const port = parseInt(process.env.PORT || '3000', 10);
    const host = process.env.HOST || 'localhost';
    
    await app.listen({ port, host });
    console.log(`Help & Support Service listening on ${host}:${port}`);
  } catch (error) {
    console.error('Failed to start Help & Support service:', error);
    process.exit(1);
  }
}

main();