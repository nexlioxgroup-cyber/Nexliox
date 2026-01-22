import { bootstrap } from "./bootstrap/server";
import {
  ExpirySweeper,
  DeliveryReconciler,
  AttachmentScanner,
  ConversationCompactor,
  PresenceHeartbeat,
  CallCleanup,
  CallRecordingProcessor,
} from "./background-jobs";
import { RoomExpirySweeper } from "./background-jobs/RoomExpirySweeper";
import { AiIntegrationServiceImpl } from "./application/services/AiIntegrationService";
import { StorageServiceImpl } from "./application/services/StorageService";
import { ServiceFactory } from "./infrastructure/factories/ServiceFactory";

// Load environment variables from .env file
import dotenv from "dotenv";
dotenv.config();

// Handle uncaught exceptions
process.on("uncaughtException", (err) => {
  console.error("Uncaught Exception:", err);
  process.exit(1);
});

// Handle unhandled promise rejections
process.on("unhandledRejection", (reason, promise) => {
  console.error("Unhandled Rejection at:", promise, "reason:", reason);
  process.exit(1);
});

async function main() {
  const { app, services, webSocketServer } = await bootstrap();

  // Create and start background jobs
  const expirySweeper = new ExpirySweeper(services.ephemeralMessageService);
  const deliveryReconciler = new DeliveryReconciler(
    services.messageStatusRepository,
    services.notificationService,
    services.dbPool,
  );
  const attachmentScanner = new AttachmentScanner(
    services.attachmentRepository,
    new AiIntegrationServiceImpl(),
  );
  const conversationCompactor = new ConversationCompactor(
    services.conversationRepository,
    services.messageRepository,
  );
  const presenceHeartbeat = new PresenceHeartbeat();
  const callCleanup = new CallCleanup();
  const callRecordingProcessor = new CallRecordingProcessor(
    services.callSessionRepository,
    new StorageServiceImpl(),
  );

  // Room expiry sweeper (for time-bound rooms)
  const roomService = ServiceFactory.getInstance().createRoomService(services.roomRepository);
  const roomExpirySweeper = new RoomExpirySweeper(roomService);

  // Start background jobs
  expirySweeper.start();
  deliveryReconciler.start();
  attachmentScanner.start();
  conversationCompactor.start();
  presenceHeartbeat.start();
  callCleanup.start();
  callRecordingProcessor.start();
  roomExpirySweeper.start();

  try {
    // Add onClose hook for graceful shutdown
    app.addHook("onClose", async () => {
      // Stop gRPC server if it exists
      // Note: We would need to access the grpcServer from the bootstrap result
      // For now, we'll just log that we're shutting down
      
      // Close Redis connections
      // Note: We would need to access the serviceFactory from the bootstrap result
      console.log("Closing connections...");
    });

    await app.listen({
      host: process.env.HOST || "0.0.0.0",
      port: parseInt(process.env.PORT || "3003"),
    });
    console.log(
      `Chat & Calls Service listening on port ${process.env.PORT || "3003"}`,
    );
  } catch (err) {
    console.error("Failed to start server:", err);
    process.exit(1);
  }

  // Graceful shutdown
  process.on("SIGINT", async () => {
    console.log("Shutting down gracefully...");

    // Stop background jobs
    expirySweeper.stop();
    deliveryReconciler.stop();
    attachmentScanner.stop();
    conversationCompactor.stop();
    presenceHeartbeat.stop();
    callCleanup.stop();
    callRecordingProcessor.stop();

    // Close server
    await app.close();
    console.log("Server closed");
    process.exit(0);
  });

  process.on("SIGTERM", async () => {
    console.log("Shutting down gracefully...");

    // Stop background jobs
    expirySweeper.stop();
    deliveryReconciler.stop();
    attachmentScanner.stop();
    conversationCompactor.stop();
    presenceHeartbeat.stop();
    callCleanup.stop();
    callRecordingProcessor.stop();

    // Close server
    await app.close();
    console.log("Server closed");
    process.exit(0);
  });
}

main();