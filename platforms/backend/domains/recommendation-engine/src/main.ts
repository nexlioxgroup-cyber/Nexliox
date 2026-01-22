import { bootstrap } from '@bootstrap/index';

bootstrap()
  .then(() => {
    console.log('Recommendation Engine Service started successfully');
  })
  .catch((error) => {
    console.error('Failed to start Recommendation Engine Service:', error);
    process.exit(1);
  });