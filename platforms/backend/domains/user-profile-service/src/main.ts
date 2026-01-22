import { bootstrap } from './bootstrap';
import { GrpcServer } from './infrastructure/grpc/server';

async function main() {
  try {
    const { fastifyApp, profileService } = await bootstrap();
    await fastifyApp.listen({ 
      port: parseInt(process.env.NEXLIOX_USER_PROFILE_PORT || '3001'), 
      host: process.env.NEXLIOX_USER_PROFILE_HOST || '0.0.0.0'
    });
    console.log(`User Profile REST service listening on port ${process.env.NEXLIOX_USER_PROFILE_PORT || '3001'}`);
    
    // Start gRPC server
    const grpcServer = new GrpcServer(profileService);
    grpcServer.start(parseInt(process.env.NEXLIOX_USER_PROFILE_GRPC_PORT || '50051'));
    console.log(`User Profile gRPC service listening on port ${process.env.NEXLIOX_USER_PROFILE_GRPC_PORT || '50051'}`);
  } catch (error) {
    console.error('Failed to start User Profile service:', error);
    process.exit(1);
  }
}

main();