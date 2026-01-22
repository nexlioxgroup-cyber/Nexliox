/**
 * Example of how to integrate the API Gateway with the Nexliox platform
 */

import { GatewayService } from './GatewayService';

// Configuration for the gateway
const gatewayConfig = {
  port: parseInt(process.env.GATEWAY_PORT || '3000', 10),
  host: process.env.GATEWAY_HOST || '0.0.0.0',
  jwtSecret: process.env.JWT_SECRET || 'nexliox-jwt-secret',
  redisUrl: process.env.REDIS_URL || 'redis://localhost:6379',
  corsOrigin: process.env.CORS_ORIGIN || '*',
  logLevel: (process.env.LOG_LEVEL as any) || 'info',
  services: {
    'auth': { url: process.env.AUTH_SERVICE_URL || 'http://auth-service:3001', description: 'Auth Service' },
    'user-profile': { url: process.env.USER_PROFILE_SERVICE_URL || 'http://user-profile-service:3002', description: 'User Profile Service' },
    'payments': { url: process.env.PAYMENTS_SERVICE_URL || 'http://payments-service:3003', description: 'Payments Service' },
    'social-feed': { url: process.env.SOCIAL_FEED_SERVICE_URL || 'http://social-feed-service:3004', description: 'Social Feed Service' },
    'video': { url: process.env.VIDEO_SERVICE_URL || 'http://video-service:3005', description: 'Video Service' },
    // Add other services as needed
  }
};

// Create and start the gateway
async function startGateway() {
  const gateway = new GatewayService(gatewayConfig);
  
  // Graceful shutdown
  process.on('SIGTERM', async () => {
    console.log('Shutting down API Gateway...');
    await gateway.stop();
    process.exit(0);
  });
  
  process.on('SIGINT', async () => {
    console.log('Shutting down API Gateway...');
    await gateway.stop();
    process.exit(0);
  });
  
  // Start the gateway
  await gateway.start();
}

// Start the gateway if this file is run directly
if (require.main === module) {
  startGateway().catch(error => {
    console.error('Failed to start API Gateway:', error);
    process.exit(1);
  });
}

export { gatewayConfig };