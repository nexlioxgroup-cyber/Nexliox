import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import { SearchIndexRepository } from '../../src/infrastructure/repositories/SearchIndexRepository';

describe('SearchIndexRepository', () => {
  let repository: SearchIndexRepository;

  beforeEach(() => {
    // Create repository instance
    repository = new SearchIndexRepository();
  });

  it('should create repository instance', () => {
    // Assert
    expect(repository).toBeDefined();
  });

  it('should have create method', () => {
    // Assert
    expect(typeof repository.create).toBe('function');
  });

  it('should have update method', () => {
    // Assert
    expect(typeof repository.update).toBe('function');
  });

  it('should have findById method', () => {
    // Assert
    expect(typeof repository.findById).toBe('function');
  });

  it('should have delete method', () => {
    // Assert
    expect(typeof repository.delete).toBe('function');
  });

  it('should have findByOwnerId method', () => {
    // Assert
    expect(typeof repository.findByOwnerId).toBe('function');
  });

  it('should have deleteByOwnerId method', () => {
    // Assert
    expect(typeof repository.deleteByOwnerId).toBe('function');
  });

  it('should have save method', () => {
    // Assert
    expect(typeof repository.save).toBe('function');
  });
});