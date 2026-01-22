import { bootstrap } from "./bootstrap/server";
async function main() {
  try {
    const app = await bootstrap();
    await app.listen({
      port: parseInt(process.env.NEXLIOX_AUTH_PORT || "3000"),
      host: process.env.NEXLIOX_AUTH_HOST || "0.0.0.0",
    });
    console.log(
      `Auth service listening on port ${process.env.NEXLIOX_AUTH_PORT || "3000"}`,
    );
  } catch (error) {
    console.error("Failed to start Auth service:", error);
    process.exit(1);
  }
}

main();
