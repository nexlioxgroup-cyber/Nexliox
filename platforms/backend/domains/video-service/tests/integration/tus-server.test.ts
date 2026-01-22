import { TUSServer } from '../../src/infrastructure/services/TUSServer';
import * as fs from 'fs/promises';
import * as path from 'path';

describe('TUSServer', () => {
  let tusServer: TUSServer;
  const testStoragePath = './test-tus-storage';

  beforeAll(async () => {
    // Clean up any existing test storage
    try {
      await fs.rm(testStoragePath, { recursive: true, force: true });
    } catch (error) {
      // Ignore errors if directory doesn't exist
    }
  });

  afterAll(async () => {
    // Clean up test storage
    try {
      await fs.rm(testStoragePath, { recursive: true, force: true });
    } catch (error) {
      // Ignore errors
    }
  });

  beforeEach(() => {
    tusServer = new TUSServer({
      path: '/tus',
      storagePath: testStoragePath,
      maxSize: 1024 * 1024, // 1MB for testing
      expireHours: 1
    });
  });

  afterEach(() => {
    // Clean up after each test
    jest.clearAllMocks();
  });

  describe('constructor', () => {
    it('should create a TUS server instance', () => {
      expect(tusServer).toBeDefined();
      expect(tusServer.getServer()).toBeDefined();
    });

    it('should create storage directory', async () => {
      const storagePath = path.resolve(testStoragePath);
      const exists = await fs.access(storagePath).then(() => true).catch(() => false);
      expect(exists).toBe(true);
    });
  });

  describe('handle', () => {
    it('should have a handle method', () => {
      expect(typeof tusServer.handle).toBe('function');
    });
  });

  describe('cleanUpExpiredUploads', () => {
    it('should have a cleanUpExpiredUploads method', () => {
      expect(typeof tusServer.cleanUpExpiredUploads).toBe('function');
    });
  });

  describe('getUpload', () => {
    it('should throw error for non-existent upload', async () => {
      await expect(tusServer.getUpload('non-existent-id'))
        .rejects
        .toThrow('Upload not found: non-existent-id');
    });
  });

  describe('deleteUpload', () => {
    it('should throw error for non-existent upload', async () => {
      await expect(tusServer.deleteUpload('non-existent-id'))
        .rejects
        .toThrow('Failed to delete upload: non-existent-id');
    });
  });

  describe('isUploadComplete', () => {
    it('should return false for non-existent upload', async () => {
      const result = await tusServer.isUploadComplete('non-existent-id');
      expect(result).toBe(false);
    });
  });

  describe('getUploadMetadata', () => {
    it('should throw error for non-existent upload', async () => {
      await expect(tusServer.getUploadMetadata('non-existent-id'))
        .rejects
        .toThrow('Failed to get upload metadata: non-existent-id');
    });
  });
});