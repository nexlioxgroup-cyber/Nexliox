import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import { HyperLocalDiscoveryService } from '../../src/application/services/HyperLocalDiscoveryService';

// Mock Elasticsearch client
jest.mock('@elastic/elasticsearch', () => {
  return {
    Client: jest.fn().mockImplementation(() => {
      return {
        search: jest.fn(),
        update: jest.fn(),
        get: jest.fn(),
      };
    })
  };
});

// Mock config
jest.mock('../../src/config', () => {
  return {
    config: {
      ELASTICSEARCH_URL: 'http://localhost:9200'
    }
  };
});

describe('HyperLocalDiscoveryService', () => {
  let hyperLocalDiscoveryService: HyperLocalDiscoveryService;
  let mockElasticsearch: any;

  beforeEach(() => {
    hyperLocalDiscoveryService = new HyperLocalDiscoveryService();
    mockElasticsearch = (hyperLocalDiscoveryService as any).elasticsearch;
  });

  describe('discover', () => {
    it('should discover content within specified radius', async () => {
      // Arrange
      const mockResponse = {
        hits: {
          total: { value: 1 },
          hits: [
            {
              _id: '1',
              _score: 1.0,
              _source: {
                type: 'user',
                text: 'Nearby user',
                location: {
                  lat: 40.7128,
                  lon: -74.0060
                },
                privacyFlags: {
                  searchVisibility: true,
                  invisibleMode: false
                }
              }
            }
          ]
        }
      };

      mockElasticsearch.search = jest.fn().mockResolvedValue(mockResponse);

      const request = {
        userId: 'user-123',
        latitude: 40.7128,
        longitude: -74.0060,
        radiusMeters: 1000,
        discoveryType: 'people',
        excludeInvisible: true,
        zeroAlgorithm: false,
        page: 0,
        size: 10
      };

      // Act
      const result = await hyperLocalDiscoveryService.discover(request);

      // Assert
      expect(mockElasticsearch.search).toHaveBeenCalledWith(
        expect.objectContaining({
          body: expect.objectContaining({
            query: expect.objectContaining({
              bool: expect.objectContaining({
                filter: expect.arrayContaining([
                  expect.objectContaining({
                    geo_distance: expect.objectContaining({
                      distance: '1000m'
                    })
                  })
                ])
              })
            })
          })
        })
      );
      expect(result.results).toHaveLength(1);
      expect(result.results[0].id).toBe('1');
      expect(result.results[0].type).toBe('user');
    });

    it('should validate radius is within allowed range', async () => {
      // Arrange
      const request = {
        userId: 'user-123',
        latitude: 40.7128,
        longitude: -74.0060,
        radiusMeters: 100, // Below minimum of 500m
        discoveryType: 'people',
        excludeInvisible: true,
        zeroAlgorithm: false,
        page: 0,
        size: 10
      };

      // Act & Assert
      await expect(hyperLocalDiscoveryService.discover(request))
        .rejects.toThrow('Radius must be between 500m and 5000m');
    });
  });

  describe('findLocalPeople', () => {
    it('should find local people with similar interests', async () => {
      // Arrange
      const mockResponse = {
        hits: {
          total: { value: 1 },
          hits: [
            {
              _id: 'user-1',
              _score: 1.0,
              _source: {
                type: 'user',
                text: 'Nearby person with similar interests',
                location: {
                  lat: 40.7128,
                  lon: -74.0060
                },
                privacyFlags: {
                  searchVisibility: true,
                  invisibleMode: false
                }
              }
            }
          ]
        }
      };

      mockElasticsearch.search = jest.fn().mockResolvedValue(mockResponse);

      const request = {
        userId: 'user-123',
        latitude: 40.7128,
        longitude: -74.0060,
        radiusMeters: 1000,
        excludeInvisible: true,
        page: 0,
        size: 10
      };

      // Act
      const result = await hyperLocalDiscoveryService.findLocalPeople(request, ['technology', 'gaming']);

      // Assert
      expect(result.results).toHaveLength(1);
      expect(result.results[0].id).toBe('user-1');
    });
  });

  describe('findLocalStories', () => {
    it('should find local stories and trends', async () => {
      // Arrange
      const mockResponse = {
        hits: {
          total: { value: 1 },
          hits: [
            {
              _id: 'story-1',
              _score: 1.0,
              _source: {
                type: 'story',
                text: 'Local community event',
                location: {
                  lat: 40.7128,
                  lon: -74.0060
                },
                privacyFlags: {
                  searchVisibility: true,
                  invisibleMode: false
                }
              }
            }
          ]
        }
      };

      mockElasticsearch.search = jest.fn().mockResolvedValue(mockResponse);

      const request = {
        userId: 'user-123',
        latitude: 40.7128,
        longitude: -74.0060,
        radiusMeters: 1000,
        excludeInvisible: true,
        page: 0,
        size: 10
      };

      // Act
      const result = await hyperLocalDiscoveryService.findLocalStories(request, ['community', 'events']);

      // Assert
      expect(result.results).toHaveLength(1);
      expect(result.results[0].id).toBe('story-1');
    });
  });

  describe('setInvisibleMode', () => {
    it('should set user invisible mode', async () => {
      // Arrange
      const mockUpdateResponse = {
        result: 'updated'
      };

      mockElasticsearch.update = jest.fn().mockResolvedValue(mockUpdateResponse);

      // Act
      const result = await hyperLocalDiscoveryService.setInvisibleMode('user-123', true);

      // Assert
      expect(result).toBe(true);
      expect(mockElasticsearch.update).toHaveBeenCalledWith(
        expect.objectContaining({
          body: expect.objectContaining({
            doc: expect.objectContaining({
              'privacyFlags.invisibleMode': true,
              'privacyFlags.searchVisibility': true
            })
          })
        })
      );
    });
  });

  describe('isInvisibleMode', () => {
    it('should return true if user is in invisible mode', async () => {
      // Arrange
      const mockGetResponse = {
        _source: {
          privacyFlags: {
            invisibleMode: true
          }
        }
      };

      mockElasticsearch.get = jest.fn().mockResolvedValue(mockGetResponse);

      // Act
      const result = await hyperLocalDiscoveryService.isInvisibleMode('user-123');

      // Assert
      expect(result).toBe(true);
    });

    it('should return false if user is not in invisible mode', async () => {
      // Arrange
      const mockGetResponse = {
        _source: {
          privacyFlags: {
            invisibleMode: false
          }
        }
      };

      mockElasticsearch.get = jest.fn().mockResolvedValue(mockGetResponse);

      // Act
      const result = await hyperLocalDiscoveryService.isInvisibleMode('user-123');

      // Assert
      expect(result).toBe(false);
    });

    it('should return false if user does not exist', async () => {
      // Arrange
      mockElasticsearch.get = jest.fn().mockRejectedValue(new Error('User not found'));

      // Act
      const result = await hyperLocalDiscoveryService.isInvisibleMode('user-123');

      // Assert
      expect(result).toBe(false);
    });
  });

  describe('getVisibleUsers', () => {
    it('should get users that are not in invisible mode', async () => {
      // Arrange
      const mockResponse = {
        hits: {
          total: { value: 1 },
          hits: [
            {
              _id: 'user-1',
              _score: 1.0,
              _source: {
                type: 'user',
                text: 'Visible user',
                location: {
                  lat: 40.7128,
                  lon: -74.0060
                },
                privacyFlags: {
                  searchVisibility: true,
                  invisibleMode: false
                }
              }
            }
          ]
        }
      };

      mockElasticsearch.search = jest.fn().mockResolvedValue(mockResponse);

      const request = {
        userId: 'user-123',
        latitude: 40.7128,
        longitude: -74.0060,
        radiusMeters: 1000,
        excludeInvisible: true,
        page: 0,
        size: 10
      };

      // Act
      const result = await hyperLocalDiscoveryService.getVisibleUsers(request);

      // Assert
      expect(result.results).toHaveLength(1);
      expect(result.results[0].id).toBe('user-1');
      expect(result.results[0].privacyFlags?.invisibleMode).toBe(false);
    });
  });

  describe('getZeroAlgorithmResults', () => {
    it('should get hyper-local results without algorithmic personalization', async () => {
      // Arrange
      const mockResponse = {
        hits: {
          total: { value: 1 },
          hits: [
            {
              _id: 'content-1',
              _score: 1.0,
              _source: {
                type: 'post',
                text: 'Local post',
                location: {
                  lat: 40.7128,
                  lon: -74.0060
                },
                privacyFlags: {
                  searchVisibility: true,
                  invisibleMode: false
                }
              }
            }
          ]
        }
      };

      mockElasticsearch.search = jest.fn().mockResolvedValue(mockResponse);

      const request = {
        userId: 'user-123',
        latitude: 40.7128,
        longitude: -74.0060,
        radiusMeters: 1000,
        discoveryType: 'all',
        excludeInvisible: true,
        page: 0,
        size: 10
      };

      // Act
      const result = await hyperLocalDiscoveryService.getZeroAlgorithmResults(request);

      // Assert
      expect(result.results).toHaveLength(1);
      expect(result.results[0].id).toBe('content-1');
      expect(result.results[0].type).toBe('post');
    });
  });
});