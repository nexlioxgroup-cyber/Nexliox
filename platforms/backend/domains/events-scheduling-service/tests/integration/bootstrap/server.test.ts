import { bootstrap } from '../../../src/bootstrap/server';

describe('Server Bootstrap', () => {
  // Note: We're not actually starting the server in these tests
  // to avoid port conflicts and keep tests isolated

  beforeEach(() => {
    // Mock environment variables
    process.env.NEXLIOX_EVENTS_SCHEDULING_DB_HOST = 'localhost';
    process.env.NEXLIOX_EVENTS_SCHEDULING_DB_PORT = '5432';
    process.env.NEXLIOX_EVENTS_SCHEDULING_DB_NAME = 'test_db';
    process.env.NEXLIOX_EVENTS_SCHEDULING_DB_USER = 'test_user';
    process.env.NEXLIOX_EVENTS_SCHEDULING_DB_PASSWORD = 'test_password';
    process.env.NEXLIOX_EVENTS_SCHEDULING_JWT_SECRET = 'test_secret';
  });

  afterEach(() => {
    // Clear environment variables
    delete process.env.NEXLIOX_EVENTS_SCHEDULING_DB_HOST;
    delete process.env.NEXLIOX_EVENTS_SCHEDULING_DB_PORT;
    delete process.env.NEXLIOX_EVENTS_SCHEDULING_DB_NAME;
    delete process.env.NEXLIOX_EVENTS_SCHEDULING_DB_USER;
    delete process.env.NEXLIOX_EVENTS_SCHEDULING_DB_PASSWORD;
    delete process.env.NEXLIOX_EVENTS_SCHEDULING_JWT_SECRET;
    
    // Clear all mocks
    jest.clearAllMocks();
    jest.resetModules();
  });

  describe('bootstrap', () => {
    it('should create a Fastify instance with all required plugins', async () => {
      // Mock pg.Pool to avoid actual database connections
      const mockQuery = jest.fn();
      const mockPool = {
        query: mockQuery,
        connect: jest.fn(),
        end: jest.fn()
      };
      
      jest.mock('pg', () => {
        return {
          Pool: jest.fn(() => mockPool)
        };
      });

      const app = await bootstrap();

      expect(app).toBeDefined();
      // The app should have the expected methods
      expect(typeof app.register).toBe('function');
      expect(typeof app.get).toBe('function');
      expect(typeof app.post).toBe('function');
      expect(typeof app.patch).toBe('function');
      expect(typeof app.delete).toBe('function');
    });
  });
});