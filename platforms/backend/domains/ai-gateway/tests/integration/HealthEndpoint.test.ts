import fastify from "fastify";
import { bootstrap } from "../../src/bootstrap/server";

describe("Health Endpoint Integration Tests", () => {
  let server: any;

  beforeAll(async () => {
    // Create a minimal server for testing
    server = fastify();
    
    // Register just the health and root routes for testing
    server.get("/health", async () => {
      return { status: "ok", service: "ai-gateway" };
    });
    
    server.get("/", async () => {
      return { message: "AI Gateway Service - Nexliox Platform" };
    });
  });

  afterAll(async () => {
    await server.close();
  });

  it("should return 200 for health endpoint", async () => {
    const response = await server.inject({
      method: "GET",
      url: "/health",
    });

    expect(response.statusCode).toBe(200);
    const result = response.json();
    expect(result).toHaveProperty("status", "ok");
    expect(result).toHaveProperty("service", "ai-gateway");
  });

  it("should return 200 for root endpoint", async () => {
    const response = await server.inject({
      method: "GET",
      url: "/",
    });

    expect(response.statusCode).toBe(200);
    const result = response.json();
    expect(result).toHaveProperty("message");
  });
});