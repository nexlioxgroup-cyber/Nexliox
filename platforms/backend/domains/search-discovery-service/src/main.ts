import { bootstrap } from '@bootstrap/server';

bootstrap()
  .then(() => {
    console.log('Search & Discovery Service started successfully');
  })
  .catch((error) => {
    console.error('Failed to start Search & Discovery Service:', error);
    process.exit(1);
  });