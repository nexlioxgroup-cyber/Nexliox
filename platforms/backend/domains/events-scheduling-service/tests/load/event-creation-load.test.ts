import { bootstrap } from '../../src/bootstrap/server';
import { FastifyInstance } from 'fastify';

describe('Event Creation Load Test', () => {
  let app: FastifyInstance;

  beforeAll(async () => {
    // Mock environment variables for testing
    process.env.NEXLIOX_EVENTS_SCHEDULING_DB_HOST = 'localhost';
    process.env.NEXLIOX_EVENTS_SCHEDULING_DB_PORT = '5432';
    process.env.NEXLIOX_EVENTS_SCHEDULING_DB_NAME = 'test_db';
    process.env.NEXLIOX_EVENTS_SCHEDULING_DB_USER = 'test_user';
    process.env.NEXLIOX_EVENTS_SCHEDULING_DB_PASSWORD = 'test_password';
    process.env.NEXLIOX_EVENTS_SCHEDULING_JWT_SECRET = 'test_secret';

    // Mock the database to avoid actual connections
    jest.mock('pg', () => {
      const mockQuery = jest.fn().mockResolvedValue({
        rows: [{ 
          id: 'test-event-id',
          title: 'Load Test Event',
          description: 'Load test event description',
          is_paid: false,
          recurrence_spec: null,
          host_id: 'test-host-id',
          status: 'draft',
          event_type: 'public',
          location: 'Test Location',
          start_time: new Date().toISOString(),
          end_time: new Date(Date.now() + 3600000).toISOString(),
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          deleted_at: null
        }],
        rowCount: 1
      });
      const mPool = {
        query: mockQuery,
        connect: jest.fn(),
        end: jest.fn()
      };
      return { Pool: jest.fn(() => mPool) };
    });

    // Create a mock fastify app instance
    app = await bootstrap();
  });

  afterAll(async () => {
    // Clear environment variables
    delete process.env.NEXLIOX_EVENTS_SCHEDULING_DB_HOST;
    delete process.env.NEXLIOX_EVENTS_SCHEDULING_DB_PORT;
    delete process.env.NEXLIOX_EVENTS_SCHEDULING_DB_NAME;
    delete process.env.NEXLIOX_EVENTS_SCHEDULING_DB_USER;
    delete process.env.NEXLIOX_EVENTS_SCHEDULING_DB_PASSWORD;
    delete process.env.NEXLIOX_EVENTS_SCHEDULING_JWT_SECRET;
  });

  it('should handle concurrent event creation requests', async () => {
    const eventInput = {
      title: 'Concurrent Test Event',
      description: 'Concurrent test event description',
      isPaid: false,
      hostId: 'test-user-123',
      eventType: 'public',
      location: 'Test Location',
      startTime: new Date().toISOString(),
      endTime: new Date(Date.now() + 3600000).toISOString()
    };

    // Create multiple concurrent requests
    const requests = Array(10).fill(null).map(() => 
      app.inject({
        method: 'POST',
        url: '/events',
        payload: eventInput
      })
    );

    const responses = await Promise.all(requests);

    // Check that all requests were successful
    responses.forEach(response => {
      expect(response.statusCode).toBe(201);
      const body = JSON.parse(response.body);
      expect(body.id).toBeDefined();
      expect(body.title).toBe(eventInput.title);
      expect(body.status).toBe('draft');
    });
  }, 10000); // 10 second timeout

  it('should maintain response times under load', async () => {
    const eventInput = {
      title: 'Performance Test Event',
      description: 'Performance test event description',
      isPaid: false,
      hostId: 'test-user-123',
      eventType: 'public',
      location: 'Test Location',
      startTime: new Date().toISOString(),
      endTime: new Date(Date.now() + 3600000).toISOString()
    };

    // Measure response time for multiple requests
    const startTime = Date.now();
    const requests = Array(50).fill(null).map(() => 
      app.inject({
        method: 'POST',
        url: '/events',
        payload: eventInput
      })
    );

    const responses = await Promise.all(requests);
    const endTime = Date.now();
    const totalTime = endTime - startTime;
    const avgResponseTime = totalTime / responses.length;

    // Check that all requests were successful
    responses.forEach(response => {
      expect(response.statusCode).toBe(201);
    });

    // Check that average response time is reasonable (under 100ms)
    expect(avgResponseTime).toBeLessThan(100);
  }, 15000); // 15 second timeout
});