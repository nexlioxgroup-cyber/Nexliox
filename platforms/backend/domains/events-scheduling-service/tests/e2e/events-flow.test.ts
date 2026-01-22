// Mock database before importing the server
let eventData: any = {
  id: 'test-event-id',
  title: 'E2E Test Event',
  description: 'End-to-end test event',
  is_paid: false,
  recurrence_spec: null,
  host_id: 'test-user-123',
  status: 'draft',
  event_type: 'public',
  location: 'Test Location',
  start_time: new Date('2023-12-01T10:00:00Z').toISOString(),
  end_time: new Date('2023-12-01T12:00:00Z').toISOString(),
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
  deleted_at: null
};

const mockQuery = jest.fn((query, params) => {
  // Handle different types of queries
  if (query.includes('INSERT INTO events')) {
    return Promise.resolve({
      rows: [eventData],
      rowCount: 1
    });
  } else if (query.includes('SELECT') && query.includes('FROM events') && !query.includes('WHERE id = $1')) {
    // Get all events query
    return Promise.resolve({
      rows: [eventData],
      rowCount: 1
    });
  } else if (query.includes('SELECT') && query.includes('FROM events') && query.includes('WHERE id = $1')) {
    // Get specific event query
    return Promise.resolve({
      rows: [eventData],
      rowCount: 1
    });
  } else if (query.includes('UPDATE events') && query.includes('SET status = $1') && query.includes('WHERE id = $2')) {
    // Publish event query
    eventData.status = 'published';
    eventData.updated_at = new Date().toISOString();
    return Promise.resolve({
      rows: [eventData],
      rowCount: 1
    });
  } else if (query.includes('UPDATE events')) {
    // General update event query
    // Parse the query to determine which fields are being updated
    if (query.includes('title = $1')) {
      eventData.title = params[0];
    }
    if (query.includes('status = $2')) {
      eventData.status = params[1];
    }
    eventData.updated_at = new Date().toISOString();
    return Promise.resolve({
      rows: [eventData],
      rowCount: 1
    });
  } else if (query.includes('DELETE FROM events')) {
    eventData.deleted_at = new Date();
    return Promise.resolve({
      rowCount: 1
    });
  }
  
  // Default response
  return Promise.resolve({
    rows: [eventData],
    rowCount: 1
  });
});

const mockPool = {
  query: mockQuery,
  connect: jest.fn(),
  end: jest.fn()
};

jest.mock('pg', () => {
  return { Pool: jest.fn(() => mockPool) };
});

import { bootstrap } from '../../src/bootstrap/server';

describe('Events Scheduling Service E2E Tests', () => {
  let app: any;
  let server: any;

  beforeAll(async () => {
    // Mock environment variables
    process.env.NEXLIOX_EVENTS_SCHEDULING_DB_HOST = 'localhost';
    process.env.NEXLIOX_EVENTS_SCHEDULING_DB_PORT = '5432';
    process.env.NEXLIOX_EVENTS_SCHEDULING_DB_NAME = 'test_db';
    process.env.NEXLIOX_EVENTS_SCHEDULING_DB_USER = 'test_user';
    process.env.NEXLIOX_EVENTS_SCHEDULING_DB_PASSWORD = 'test_password';
    process.env.NEXLIOX_EVENTS_SCHEDULING_JWT_SECRET = 'test_secret';

    // Start the server
    app = await bootstrap();
    server = await app.listen({ 
      port: 3001, 
      host: '127.0.0.1' 
    });
  });

  afterAll(async () => {
    if (app) {
      await app.close();
    }
    // Clean up environment variables
    delete process.env.NEXLIOX_EVENTS_SCHEDULING_DB_HOST;
    delete process.env.NEXLIOX_EVENTS_SCHEDULING_DB_PORT;
    delete process.env.NEXLIOX_EVENTS_SCHEDULING_DB_NAME;
    delete process.env.NEXLIOX_EVENTS_SCHEDULING_DB_USER;
    delete process.env.NEXLIOX_EVENTS_SCHEDULING_DB_PASSWORD;
    delete process.env.NEXLIOX_EVENTS_SCHEDULING_JWT_SECRET;
  });

  describe('Health Check', () => {
    it('should return healthy status', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/health'
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body.status).toBe('ok');
      expect(body.service).toBe('events-scheduling');
    });
  });

  describe('Event Management Flow', () => {
    let eventId: string;

    it('should create a new event', async () => {
      const eventInput = {
        title: 'E2E Test Event',
        description: 'End-to-end test event',
        isPaid: false,
        hostId: 'test-user-123',
        eventType: 'public',
        location: 'Test Location',
        startTime: new Date('2023-12-01T10:00:00Z').toISOString(),
        endTime: new Date('2023-12-01T12:00:00Z').toISOString()
      };

      const response = await app.inject({
        method: 'POST',
        url: '/events',
        payload: eventInput
      });

      expect(response.statusCode).toBe(201);
      const body = JSON.parse(response.body);
      expect(body.id).toBeDefined();
      expect(body.title).toBe(eventInput.title);
      expect(body.status).toBe('draft');
      
      eventId = body.id;
    });

    it('should retrieve the created event', async () => {
      const response = await app.inject({
        method: 'GET',
        url: `/events/${eventId}`
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body.id).toBe(eventId);
      expect(body.title).toBe('E2E Test Event');
    });

    it('should update the event', async () => {
      const updateData = {
        title: 'Updated E2E Test Event',
        status: 'published'
      };

      const response = await app.inject({
        method: 'PATCH',
        url: `/events/${eventId}`,
        payload: updateData
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body.title).toBe(updateData.title);
      expect(body.status).toBe(updateData.status);
    });

    it('should publish the event', async () => {
      const response = await app.inject({
        method: 'POST',
        url: `/events/${eventId}/publish`
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body.status).toBe('published');
    });

    it('should delete the event', async () => {
      const response = await app.inject({
        method: 'DELETE',
        url: `/events/${eventId}`
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body.message).toBe('Event deleted successfully');
    });
  });
});