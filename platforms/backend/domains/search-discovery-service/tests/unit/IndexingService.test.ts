import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import { IndexingService } from '../../src/application/services/IndexingService';

describe('IndexingService', () => {
  let indexingService: IndexingService;

  beforeEach(() => {
    // Create service instance
    indexingService = new IndexingService();
  });

  it('should create indexing service instance', () => {
    // Assert
    expect(indexingService).toBeDefined();
  });

  it('should have indexContent method', () => {
    // Assert
    expect(typeof indexingService.indexContent).toBe('function');
  });

  it('should have bulkIndex method', () => {
    // Assert
    expect(typeof indexingService.bulkIndex).toBe('function');
  });

  it('should have softDeleteContent method', () => {
    // Assert
    expect(typeof indexingService.softDeleteContent).toBe('function');
  });

  it('should have hardDeleteContent method', () => {
    // Assert
    expect(typeof indexingService.hardDeleteContent).toBe('function');
  });

  it('should have dsrCompliantDelete method', () => {
    // Assert
    expect(typeof indexingService.dsrCompliantDelete).toBe('function');
  });

  it('should have batchDeleteContent method', () => {
    // Assert
    expect(typeof indexingService.batchDeleteContent).toBe('function');
  });

  it('should have reindexContentType method', () => {
    // Assert
    expect(typeof indexingService.reindexContentType).toBe('function');
  });

  it('should have incrementalIndex method', () => {
    // Assert
    expect(typeof indexingService.incrementalIndex).toBe('function');
  });
});