import fastify from 'fastify';
import { EventController } from '../../src/presentation/controllers/EventController';
import { EventService } from '../../src/application/services/EventService';
import { Event, EventStatus, EventType } from '../../src/domain/models/Event';

// Note: These are simplified load tests. In a real scenario, you would use
// a dedicated load testing tool like Artillery, k6, or JMeter.
// These tests are meant to be run separately with a testing tool.

describe('Load Tests', () => {
  let app: any;
  let mockEventService: EventService;
  
  // Skip these tests in regular test runs since they're for load testing
  describe.skip('API Load Testing', () => {
    beforeAll(async () => {
      app = fastify({ logger: false });
      
      // Create a mock service for load testing
      mockEventService = {
        getEvent: jest.fn(),
        getEventsByHost: jest.fn(),
        getEventsByStatus: jest.fn(),
        getEventsByType: jest.fn(),
        getEventsByTimeRange: jest.fn(),
        createEvent: jest.fn(),
        updateEvent: jest.fn(),
        deleteEvent: jest.fn(),
        publishEvent: jest.fn(),
        cancelEvent: jest.fn(),
        completeEvent: jest.fn()
      } as jest.Mocked<EventService>;
      
      const eventController = new EventController(mockEventService);
      await eventController.registerRoutes(app);
    });

    afterAll(async () => {
      if (app) {
        await app.close();
      }
    });

    it('should handle concurrent event creation requests', async () => {
      const eventInput = {
        title: 'Load Test Event',
        description: 'Load test description',
        isPaid: false,
        hostId: 'load-test-host',
        eventType: EventType.PUBLIC,
        startTime: new Date().toISOString(),
        endTime: new Date(Date.now() + 3600000).toISOString() // 1 hour from now
      };

      const mockEvent: Event = {
        id: 'load-test-event-id',
        ...eventInput,
        isPaid: false,
        status: EventStatus.DRAFT,
        startTime: new Date(eventInput.startTime),
        endTime: new Date(eventInput.endTime),
        createdAt: new Date(),
        updatedAt: new Date()
      };

      // Mock the service response
      (mockEventService.createEvent as jest.Mock).mockResolvedValue(mockEvent);

      // Simulate 100 concurrent requests
      const promises: Promise<any>[] = [];
      for (let i = 0; i < 100; i++) {
        promises.push(app.inject({
          method: 'POST',
          url: '/events',
          payload: {
            ...eventInput,
            title: `Load Test Event ${i}`
          }
        }));
      }

      const responses = await Promise.all(promises);
      
      // Check that all requests were successful
      for (const response of responses) {
        expect(response.statusCode).toBe(201);
      }
    });

    it('should handle high-frequency event retrieval requests', async () => {
      const mockEvent: Event = {
        id: 'high-frequency-event-id',
        title: 'High Frequency Test Event',
        description: 'High frequency test description',
        isPaid: true,
        recurrenceSpec: 'RRULE:FREQ=DAILY',
        hostId: 'high-frequency-host',
        status: EventStatus.PUBLISHED,
        eventType: EventType.PUBLIC,
        location: 'Test Location',
        startTime: new Date(),
        endTime: new Date(Date.now() + 3600000),
        createdAt: new Date(),
        updatedAt: new Date()
      };

      // Mock the service response
      (mockEventService.getEvent as jest.Mock).mockResolvedValue(mockEvent);

      // Simulate 1000 rapid requests
      const startTime = Date.now();
      const promises: Promise<any>[] = [];
      
      for (let i = 0; i < 1000; i++) {
        promises.push(app.inject({
          method: 'GET',
          url: '/events/high-frequency-event-id'
        }));
      }

      const responses = await Promise.all(promises);
      const endTime = Date.now();
      
      // Check that all requests were successful
      for (const response of responses) {
        expect(response.statusCode).toBe(200);
      }
      
      // Log performance metrics
      console.log(`Processed 1000 requests in ${endTime - startTime}ms`);
      console.log(`Average response time: ${(endTime - startTime) / 1000}ms`);
      
      // Expect to handle 1000 requests in under 5 seconds
      expect(endTime - startTime).toBeLessThan(5000);
    });

    it('should maintain response times under load', async () => {
      const eventInput = {
        title: 'Performance Test Event',
        description: 'Performance test description',
        isPaid: false,
        hostId: 'performance-test-host',
        eventType: EventType.PRIVATE,
        startTime: new Date().toISOString(),
        endTime: new Date(Date.now() + 3600000).toISOString()
      };

      const mockEvent: Event = {
        id: 'performance-test-event-id',
        ...eventInput,
        isPaid: false,
        status: EventStatus.DRAFT,
        startTime: new Date(eventInput.startTime),
        endTime: new Date(eventInput.endTime),
        createdAt: new Date(),
        updatedAt: new Date()
      };

      // Mock the service response
      (mockEventService.createEvent as jest.Mock).mockResolvedValue(mockEvent);

      // Measure response times for 100 requests
      const responseTimes: number[] = [];
      
      for (let i = 0; i < 100; i++) {
        const startTime = Date.now();
        const response: any = await app.inject({
          method: 'POST',
          url: '/events',
          payload: {
            ...eventInput,
            title: `Performance Test Event ${i}`
          }
        });
        const endTime = Date.now();
        
        responseTimes.push(endTime - startTime);
        expect(response.statusCode).toBe(201);
      }
      
      // Calculate statistics
      const avgResponseTime = responseTimes.reduce((a, b) => a + b, 0) / responseTimes.length;
      const maxResponseTime = Math.max(...responseTimes);
      const minResponseTime = Math.min(...responseTimes);
      
      console.log(`Response Time Statistics:`);
      console.log(`  Average: ${avgResponseTime.toFixed(2)}ms`);
      console.log(`  Minimum: ${minResponseTime}ms`);
      console.log(`  Maximum: ${maxResponseTime}ms`);
      
      // Expect average response time to be under 100ms
      expect(avgResponseTime).toBeLessThan(100);
      
      // Expect maximum response time to be under 500ms
      expect(maxResponseTime).toBeLessThan(500);
    });
  });
});