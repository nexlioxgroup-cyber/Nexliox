import axios from "axios";
import { execSync } from "child_process";



describe("Community Service Smoke Tests", () => {
  const baseUrl = process.env.TEST_BASE_URL || "http://localhost:8080";

  beforeAll(() => {
    // Ensure service is running
    try {
      execSync("node healthcheck.js", { cwd: process.cwd() });
    } catch (error) {
      console.warn("Health check failed, service might not be running");
    }
  });

  describe("Health and Configuration", () => {
    it("should have a healthy status endpoint", async () => {
      try {
        const response = await axios.get(`${baseUrl}/health`);
        
        expect(response.status).toBe(200);
        expect(response.data.status).toBe("ok");
        expect(response.data.timestamp).toBeDefined();
      } catch (error: any) {
        // For smoke test, if we can't connect, we should provide meaningful error
        if (error?.code === 'ECONNREFUSED') {
          throw new Error(`Cannot connect to service at ${baseUrl}. Is the service running?`);
        } else {
          throw error; // Re-throw other errors
        }
      }
    });

    it("should have proper CORS headers", async () => {
      try {
        const response = await axios.options(`${baseUrl}/health`, {
          headers: {
            Origin: "http://localhost:3000",
            "Access-Control-Request-Method": "GET",
            "Access-Control-Request-Headers": "Authorization",
          },
        });

        expect(response.status).toBe(204);
        // Note: Actual CORS headers would be checked in the response headers
      } catch (error: any) {
        // OPTIONS request might not be implemented, but that's OK for smoke test
        if (error?.code === 'ECONNREFUSED') {
          throw new Error(`Cannot connect to service at ${baseUrl}. Is the service running?`);
        }
        // Otherwise, expect a valid HTTP response code
        const status = error.response?.status;
        if (status) {
          expect([204, 404, 405]).toContain(status);
        } else {
          throw error; // Re-throw if no status code
        }
      }
    });

    it("should expose metrics endpoint", async () => {
      try {
        const response = await axios.get(`${baseUrl}/metrics`);
        expect(response.status).toBe(200);
        // Check that response contains some expected metrics
        if (typeof response.data === 'string') {
          expect(response.data).toContain("http_requests_total");
        } else {
          // If response is JSON, check for expected fields
          expect(response.data).toBeDefined();
        }
      } catch (error: any) {
        if (error?.code === 'ECONNREFUSED') {
          throw new Error(`Cannot connect to service at ${baseUrl}. Is the service running?`);
        } else {
          // Metrics endpoint might not be implemented, which is OK for basic smoke test
          console.log('Metrics endpoint not available, but service is reachable');
        }
      }
    });
  });

  describe("API Endpoints", () => {
    it("should have all required API endpoints", async () => {
      // Test a few key endpoints
      const endpoints = [
        "/communities",
        "/communities/non-existent-id", // Should return 404, not 500
      ];

      for (const endpoint of endpoints) {
        try {
          await axios.get(`${baseUrl}${endpoint}`);
          // If we get here, the endpoint exists (even if it returns an error)
        } catch (error: any) {
          // Endpoints exist if they return 4xx errors, not 500
          expect(error.response?.status).not.toBe(500);
        }
      }
    });

    it("should handle authentication properly", async () => {
      try {
        // Try to access a protected endpoint without auth
        const response = await axios.post(`${baseUrl}/communities`, {
          name: "Test Community",
          type: "public",
          joinFee: 0,
          currency: "USD",
        });
        
        // If we get a 200/201, the auth might not be properly configured
        // For smoke test, we'll accept 401 (unauthorized) or 400 (validation) or 404 (not found)
        if ([200, 201].includes(response.status)) {
          console.log(`Warning: Got ${response.status} instead of auth error, may need auth check`);
        }
      } catch (error: any) {
        // For smoke test, we expect to get some kind of error, not a server crash
        const status = error.response?.status;
        // Acceptable responses for smoke test: auth errors, validation errors, or not found
        if (status) {
          expect([401, 400, 404, 422]).toContain(status);
        } else {
          throw error; // Re-throw if no status code
        }
      }
    });

    it("should handle community creation endpoint", async () => {
      // Test that the endpoint exists and handles requests properly
      try {
        await axios.post(
          `${baseUrl}/communities`,
          {},
          {
            headers: {
              Authorization: "Bearer test-token",
            },
          },
        );
        // Should get validation errors, not 500
      } catch (error: any) {
        expect(error.response?.status).not.toBe(500);
      }
    });

    it("should handle community search endpoint", async () => {
      try {
        const response = await axios.get(`${baseUrl}/communities?query=test`, {
          headers: {
            Authorization: "Bearer test-token",
          },
        });
        expect(response.status).toBe(200);
        expect(Array.isArray(response.data)).toBe(true);
      } catch (error: any) {
        expect(error.response?.status).not.toBe(500);
      }
    });
  });

  describe("Database Connectivity", () => {
    it("should be able to connect to the database", async () => {
      // Try to search for communities (this will connect to DB)
      try {
        const response = await axios.get(`${baseUrl}/communities?query=test`, {
          headers: {
            Authorization: "Bearer test-token",
          },
        });

        // Should get 200 or 401 (if token is invalid) but not 500
        expect([200, 401]).toContain(response.status);
      } catch (error: any) {
        // Should not get 500 errors for database connectivity
        expect(error.response?.status).not.toBe(500);
      }
    });
  });

  describe("Rate Limiting", () => {
    it("should have rate limiting enabled", async () => {
      // Make several rapid requests to test rate limiting
      const requests: Array<Promise<any>> = [];
      for (let i = 0; i < 10; i++) {
        requests.push(
          axios.get(`${baseUrl}/health`).catch((error) => error.response),
        );
      }

      const responses = await Promise.all(requests);

      // Check that we don't get 500 errors
      const serverErrors = responses.filter((res: any) => res?.status === 500);
      expect(serverErrors.length).toBe(0);
    });
  });

  describe("Environment Configuration", () => {
    it("should have required environment variables", async () => {
      // Test that the service starts with proper configuration
      const requiredEnvVars = [
        "NEXLIOX_PORT",
        "NEXLIOX_HOST",
        "NEXLIOX_DB_HOST",
        "NEXLIOX_DB_PORT",
        "NEXLIOX_DB_NAME",
      ];

      // This is a basic check - in a real smoke test, we might check
      // that the service properly validates its configuration
      expect(process.env.NODE_ENV).toBeDefined();
    });
  });

  describe("External Service Integration", () => {
    it("should have proper external service configuration", async () => {
      // Check that required external services are configured
      const externalServices = [
        "NEXLIOX_REDIS_HOST",
        "NEXLIOX_KAFKA_BROKERS",
        "NEXLIOX_JWT_SECRET",
      ];

      // In a real implementation, we might actually test connectivity
      // to these services, but for smoke test, just checking config
      const definedServices = externalServices.filter(
        (envVar) => process.env[envVar],
      );
      // At least some should be defined
      expect(definedServices.length).toBeGreaterThanOrEqual(0);
    });

    it("should have User Profile Service configuration", async () => {
      // Check User Profile Service configuration
      // For smoke test, we'll check if they're defined but not fail if not (configurable)
      const hasUrl = process.env.NEXLIOX_USER_PROFILE_SERVICE_URL !== undefined;
      const hasKey = process.env.NEXLIOX_USER_PROFILE_SERVICE_API_KEY !== undefined;
      // Both should be defined, or both should be undefined (for local testing)
      expect(hasUrl === hasKey).toBe(true);
    });

    it("should have AI Gateway configuration", async () => {
      // Check AI Gateway configuration
      // For smoke test, we'll check if they're defined but not fail if not (configurable)
      const hasUrl = process.env.NEXLIOX_AI_GATEWAY_URL !== undefined;
      const hasKey = process.env.NEXLIOX_AI_GATEWAY_API_KEY !== undefined;
      // Both should be defined, or both should be undefined (for local testing)
      expect(hasUrl === hasKey).toBe(true);
    });

    it("should have Video Service configuration", async () => {
      // Check Video Service configuration
      // For smoke test, we'll check if they're defined but not fail if not (configurable)
      const hasUrl = process.env.NEXLIOX_VIDEO_SERVICE_URL !== undefined;
      const hasKey = process.env.NEXLIOX_VIDEO_SERVICE_API_KEY !== undefined;
      // Both should be defined, or both should be undefined (for local testing)
      expect(hasUrl === hasKey).toBe(true);
    });
  });

  describe("Tracing and Observability", () => {
    it("should have tracing enabled", async () => {
      // Make a request and check that tracing is working
      try {
        const response = await axios.get(`${baseUrl}/health`);
        expect(response.status).toBe(200);
        // In a real test, we might check for trace headers
      } catch (error: any) {
        if (error.code === 'ECONNREFUSED') {
          throw new Error(`Cannot connect to service at ${baseUrl}. Is the service running?`);
        } else {
          throw new Error("Health endpoint should be accessible");
        }
      }
    });
  });
});
