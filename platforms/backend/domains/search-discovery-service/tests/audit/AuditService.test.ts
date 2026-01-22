import { Pool } from 'pg';
import { AuditService } from '../../src/infrastructure/audit/AuditService';
import { AuditLog } from '../../src/infrastructure/audit/AuditLog';

// Mock the database pool
const mockQuery = jest.fn();
const mockPool = {
  query: mockQuery,
} as unknown as Pool;

describe('AuditService', () => {
  let auditService: AuditService;

  beforeEach(() => {
    auditService = new AuditService(mockPool, 90);
    mockQuery.mockClear();
  });

  describe('log', () => {
    it('should log an audit event', async () => {
      const mockResult = {
        rows: [{
          id: 'test-id',
          timestamp: new Date(),
          service: 'search-discovery',
          action: 'TEST_ACTION',
          resource_type: 'test',
          severity: 'INFO'
        }]
      };
      
      mockQuery.mockResolvedValue(mockResult);

      const auditLog = {
        userId: 'user123',
        action: 'TEST_ACTION',
        resourceType: 'test',
        severity: 'INFO' as const
      };

      const result = await auditService.log(auditLog);

      expect(mockQuery).toHaveBeenCalledWith(
        expect.stringContaining('INSERT INTO audit_logs'),
        expect.arrayContaining([
          expect.any(String), // id
          expect.any(Date),   // timestamp
          'user123',          // userId
          undefined,          // tenantId
          'search-discovery', // service
          'TEST_ACTION',      // action
          'test',             // resourceType
          undefined,          // resourceId
          undefined,          // ipAddress
          undefined,          // userAgent
          null,               // metadata
          'INFO'              // severity
        ])
      );
      
      expect(result).toEqual(mockResult.rows[0]);
    });
  });

  describe('logSearchQuery', () => {
    it('should log a search query event', async () => {
      const mockResult = {
        rows: [{
          id: 'test-id',
          timestamp: new Date(),
          service: 'search-discovery',
          action: 'SEARCH_QUERY',
          resource_type: 'search',
          severity: 'INFO'
        }]
      };
      
      mockQuery.mockResolvedValue(mockResult);

      const result = await auditService.logSearchQuery(
        'user123',
        'test query',
        { type: 'posts' },
        10,
        50
      );

      expect(mockQuery).toHaveBeenCalledWith(
        expect.stringContaining('INSERT INTO audit_logs'),
        expect.arrayContaining([
          expect.any(String), // id
          expect.any(Date),   // timestamp
          'user123',          // userId
          undefined,          // tenantId
          'search-discovery', // service
          'SEARCH_QUERY',     // action
          'search',           // resourceType
          undefined,          // resourceId
          undefined,          // ipAddress
          undefined,          // userAgent
          expect.stringContaining('"query":"test query"'), // metadata
          'INFO'              // severity
        ])
      );
      
      expect(result).toEqual(mockResult.rows[0]);
    });
  });

  describe('logIndexingOperation', () => {
    it('should log an indexing operation event', async () => {
      const mockResult = {
        rows: [{
          id: 'test-id',
          timestamp: new Date(),
          service: 'search-discovery',
          action: 'INDEX_CREATE',
          resource_type: 'post',
          resource_id: 'post123',
          severity: 'INFO'
        }]
      };
      
      mockQuery.mockResolvedValue(mockResult);

      const result = await auditService.logIndexingOperation(
        'user123',
        'post',
        'post123',
        'create'
      );

      expect(mockQuery).toHaveBeenCalledWith(
        expect.stringContaining('INSERT INTO audit_logs'),
        expect.arrayContaining([
          expect.any(String), // id
          expect.any(Date),   // timestamp
          'user123',          // userId
          undefined,          // tenantId
          'search-discovery', // service
          'INDEX_CREATE',     // action
          'post',             // resourceType
          'post123',          // resourceId
          undefined,          // ipAddress
          undefined,          // userAgent
          expect.stringContaining('"operation":"create"'), // metadata
          'INFO'              // severity
        ])
      );
      
      expect(result).toEqual(mockResult.rows[0]);
    });
  });

  describe('logDsrOperation', () => {
    it('should log a DSR operation event', async () => {
      const mockResult = {
        rows: [{
          id: 'test-id',
          timestamp: new Date(),
          service: 'search-discovery',
          action: 'DSR_DELETE',
          resource_type: 'user_data',
          resource_id: 'content123',
          severity: 'WARN'
        }]
      };
      
      mockQuery.mockResolvedValue(mockResult);

      const result = await auditService.logDsrOperation(
        'user123',
        'delete',
        'content123'
      );

      expect(mockQuery).toHaveBeenCalledWith(
        expect.stringContaining('INSERT INTO audit_logs'),
        expect.arrayContaining([
          expect.any(String), // id
          expect.any(Date),   // timestamp
          'user123',          // userId
          undefined,          // tenantId
          'search-discovery', // service
          'DSR_DELETE',       // action
          'user_data',        // resourceType
          'content123',       // resourceId
          undefined,          // ipAddress
          undefined,          // userAgent
          expect.stringContaining('"operation":"delete"'), // metadata
          'WARN'              // severity
        ])
      );
      
      expect(result).toEqual(mockResult.rows[0]);
    });
  });

  describe('findLogs', () => {
    it('should find audit logs based on filter criteria', async () => {
      const mockResult = {
        rows: [{
          id: 'test-id',
          timestamp: new Date().toISOString(),
          user_id: 'user123',
          service: 'search-discovery',
          action: 'SEARCH_QUERY',
          resource_type: 'search',
          metadata: '{"query":"test"}',
          severity: 'INFO'
        }]
      };
      
      mockQuery.mockResolvedValue(mockResult);

      const filter = {
        userId: 'user123',
        action: 'SEARCH_QUERY'
      };

      const result = await auditService.findLogs(filter);

      expect(mockQuery).toHaveBeenCalledWith(
        expect.stringContaining('SELECT * FROM audit_logs WHERE 1=1 AND user_id = $1 AND action = $2 ORDER BY timestamp DESC'),
        ['user123', 'SEARCH_QUERY']
      );
      
      expect(result).toEqual([{
        id: 'test-id',
        timestamp: expect.any(Date),
        userId: 'user123',
        service: 'search-discovery',
        action: 'SEARCH_QUERY',
        resourceType: 'search',
        metadata: { query: 'test' },
        severity: 'INFO'
      }]);
    });
  });

  describe('cleanupOldLogs', () => {
    it('should delete old audit logs', async () => {
      const mockResult = {
        rowCount: 5
      };
      
      mockQuery.mockResolvedValue(mockResult);

      const result = await auditService.cleanupOldLogs();

      expect(mockQuery).toHaveBeenCalledWith(
        expect.stringContaining('DELETE FROM audit_logs WHERE timestamp < $1'),
        [expect.any(Date)] // cutoff date
      );
      
      expect(result).toBe(5);
    });
  });
});