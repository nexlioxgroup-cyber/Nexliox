import DatabaseConnection from "../../../src/infrastructure/database/DatabaseConnection";

// Mock the config module to avoid environment variable issues
jest.mock("../../../src/config/app-config", () => ({
  loadConfig: jest.fn().mockReturnValue({
    database: {
      host: "localhost",
      port: 5432,
      name: "test_db",
      user: "test_user",
      passwordRef: "test_password",
    }
  })
}));

// Mock pg module
jest.mock("pg", () => {
  const mockPool = {
    query: jest.fn(),
    on: jest.fn(),
    end: jest.fn(),
  };
  
  return {
    Pool: jest.fn(() => mockPool),
  };
});

describe("DatabaseConnection", () => {
  let databaseConnection: DatabaseConnection;
  
  beforeEach(() => {
    // Reset the singleton instance
    (DatabaseConnection as any).instance = null;
  });
  
  afterEach(() => {
    jest.clearAllMocks();
  });
  
  describe("getInstance", () => {
    it("should return the same instance (singleton pattern)", () => {
      const instance1 = DatabaseConnection.getInstance();
      const instance2 = DatabaseConnection.getInstance();
      
      expect(instance1).toBe(instance2);
    });
  });
  
  describe("isConnectedToDatabase", () => {
    it("should return true when database is connected", () => {
      const db = DatabaseConnection.getInstance();
      
      expect(db.isConnectedToDatabase()).toBe(true);
    });
  });
  
  describe("query", () => {
    it("should execute query when database is connected", async () => {
      const db = DatabaseConnection.getInstance();
      const mockResult = { rows: [], rowCount: 0 };
      
      // Mock the pool query method
      const pool = (db as any).pool;
      pool.query.mockResolvedValue(mockResult);
      
      const result = await db.query("SELECT * FROM creators", []);
      
      expect(result).toBe(mockResult);
      expect(pool.query).toHaveBeenCalledWith("SELECT * FROM creators", []);
    });
    
    it("should throw error when database is not connected", async () => {
      // Create a database connection instance with disconnected state
      const db = new (DatabaseConnection as any)();
      db.pool = null;
      db.isConnected = false;
      
      await expect(db.query("SELECT * FROM creators", []))
        .rejects
        .toThrow("Database connection not available");
    });
  });
  
  describe("close", () => {
    it("should close the database connection", async () => {
      const db = DatabaseConnection.getInstance();
      const pool = (db as any).pool;
      pool.end.mockResolvedValue(undefined);
      
      await db.close();
      
      expect(pool.end).toHaveBeenCalled();
      expect(db.isConnectedToDatabase()).toBe(false);
    });
  });
});