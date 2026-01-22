import fastify from "fastify";
import { metricsRegister } from "../../src/infrastructure/observability/metrics";

describe("Metrics Endpoint Integration Tests", () => {
  let server: any;

  beforeAll(async () => {
    // Create a minimal server for testing
    server = fastify();
    
    // Register just the metrics route for testing
    server.get("/metrics", async (request: any, reply: any) => {
      reply.header("Content-Type", metricsRegister.contentType);
      return await metricsRegister.metrics();
    });
  });

  afterAll(async () => {
    await server.close();
  });

  it("should return 200 for metrics endpoint", async () => {
    const response = await server.inject({
      method: "GET",
      url: "/metrics",
    });

    expect(response.statusCode).toBe(200);
    expect(response.headers["content-type"]).toContain("text/plain");
    expect(response.payload).toContain("# HELP");
    expect(response.payload).toContain("# TYPE");
  });

  it("should return Prometheus formatted metrics", async () => {
    const response = await server.inject({
      method: "GET",
      url: "/metrics",
    });

    // Check that it contains some expected metric names
    expect(response.payload).toContain("ai_request_latency_seconds");
    expect(response.payload).toContain("ai_request_total");
    expect(response.payload).toContain("ai_model_errors_total");
  });
});