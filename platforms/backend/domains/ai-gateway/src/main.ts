import { bootstrap } from "./bootstrap/server";

bootstrap()
  .then(() => {
    console.log("AI Gateway service started successfully");
  })
  .catch((error) => {
    console.error("Failed to start AI Gateway service:", error);
    process.exit(1);
  });
