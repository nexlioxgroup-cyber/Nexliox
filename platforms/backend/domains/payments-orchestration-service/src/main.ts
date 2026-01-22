import { bootstrap } from '@bootstrap/server';

bootstrap()
  .then(() => {
    console.log('Payments Orchestration Service started successfully');
  })
  .catch((error) => {
    console.error('Failed to start Payments Orchestration Service:', error);
    process.exit(1);
  });