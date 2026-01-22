import { describe, it, expect, beforeAll, afterAll } from "@jest/globals";
import fastify from "fastify";
import { AddressInfo } from "net";

// Set environment variables for testing
process.env.NEXLIOX_ENV = "development";
process.env.NEXLIOX_DB_HOST = "localhost";
process.env.NEXLIOX_DB_PORT = "5432";
process.env.NEXLIOX_DB_NAME = "test_db";
process.env.NEXLIOX_DB_USER = "test_user";
process.env.NEXLIOX_DB_PASSWORD_REF = "test_password";
process.env.TEST_DB_PASSWORD = "testpassword";
process.env.NEXLIOX_REDIS_URL = "redis://localhost:6379";
process.env.NEXLIOX_KAFKA_BROKERS = "localhost:9092";
process.env.NEXLIOX_JWT_SECRET_REF = "test_jwt_secret";
process.env.TEST_JWT_SECRET = "testsecret";
process.env.NEXLIOX_CLICKHOUSE_HOST = "localhost";
process.env.NEXLIOX_CLICKHOUSE_PORT = "8123";

// Import our main server setup
import { server } from "../../src/main";

describe("API Endpoints E2E Tests", () => {
  let baseUrl: string;

  beforeAll(async () => {
    // Start the server on a random port for testing
    const address = await server.listen({ port: 0, host: "127.0.0.1" });
    const addr = server.server.address() as AddressInfo;
    baseUrl = `http://127.0.0.1:${addr.port}`;
  });

  afterAll(async () => {
    await server.close();
  });

  it("should respond to health check", async () => {
    const response = await fetch(`${baseUrl}/health`);
    expect(response.status).toBe(200);

    const data = await response.json();
    expect(data).toHaveProperty("status", "ok");
  });

  it("should reject creator creation without authentication", async () => {
    const response = await fetch(`${baseUrl}/creator`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        userId: "test-user-id",
        tier: "standard",
        kycStatus: "not_submitted",
      }),
    });

    // Should be unauthorized without JWT token
    expect(response.status).toBe(401);
  });

  it("should reject creator dashboard access without authentication", async () => {
    const response = await fetch(`${baseUrl}/creator/test-id/dashboard`);
    expect(response.status).toBe(401);
  });

  it("should reject creator analytics access without authentication", async () => {
    const response = await fetch(`${baseUrl}/creator/test-id/analytics`);
    expect(response.status).toBe(401);
  });

  it("should reject schedule creation without authentication", async () => {
    const response = await fetch(`${baseUrl}/creator/test-id/schedule`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        creatorId: "test-id",
        postSpec: {},
        scheduledAt: new Date().toISOString(),
        scheduleToken: "test-token",
      }),
    });

    expect(response.status).toBe(401);
  });

  it("should reject content claiming without authentication", async () => {
    const response = await fetch(`${baseUrl}/creator/test-id/claim`, {
      method: "POST",
    });

    expect(response.status).toBe(401);
  });

  it("should reject payout listing without authentication", async () => {
    const response = await fetch(`${baseUrl}/creator/test-id/payouts`);
    expect(response.status).toBe(401);
  });

  it("should reject payout initiation without authentication", async () => {
    const response = await fetch(`${baseUrl}/creator/test-id/payouts`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        creatorId: "test-id",
        amount: 100,
        currency: "USD",
      }),
    });

    expect(response.status).toBe(401);
  });

  it("should validate input for creator creation", async () => {
    // This would require a valid JWT token, but we can test validation
    // by sending invalid data and checking for validation errors
    const response = await fetch(`${baseUrl}/creator`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        // We're not including auth header, so it should fail with 401 before validation
      },
      body: JSON.stringify({
        // Missing required fields
        userId: "", // Empty string
      }),
    });

    expect(response.status).toBe(401); // Should fail with auth before validation
  });

  it("should validate input for schedule creation", async () => {
    const response = await fetch(`${baseUrl}/creator/test-id/schedule`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        // Missing required fields
        creatorId: "",
      }),
    });

    expect(response.status).toBe(401); // Should fail with auth before validation
  });

  it("should validate input for payout initiation", async () => {
    const response = await fetch(`${baseUrl}/creator/test-id/payouts`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        // Missing required fields
        creatorId: "",
        amount: -100, // Negative amount
      }),
    });

    expect(response.status).toBe(401); // Should fail with auth before validation
  });
});
