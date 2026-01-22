import { FastifyInstance, FastifyRequest } from 'fastify';
import { HyperLocalDiscoveryService } from '../../application/services/HyperLocalDiscoveryService';

interface HyperLocalDiscoveryQuery {
  lat: string;      // Latitude
  lon: string;      // Longitude
  radius: string;   // Radius in meters (500 to 5000)
  type: 'people' | 'stories' | 'trends' | 'all';
  userId?: string;  // Optional user ID for personalization
  excludeInvisible?: string; // Whether to exclude invisible profiles ('true' or 'false')
  zeroAlgorithm?: string;    // Whether to use zero-algorithm mode ('true' or 'false')
  page?: string;    // Page number
  size?: string;    // Page size
  minRadius?: string; // Minimum allowed radius
  maxRadius?: string; // Maximum allowed radius
}

interface SetInvisibleModeBody {
  userId: string;
  invisible: boolean;
}

interface LocalPeopleQuery {
  lat: string;
  lon: string;
  radius: string;
  userId?: string;
  interests?: string; // Comma-separated list of interests
  excludeInvisible?: string;
  page?: string;
  size?: string;
}

interface LocalStoriesQuery {
  lat: string;
  lon: string;
  radius: string;
  userId?: string;
  storyTypes?: string; // Comma-separated list of story types
  excludeInvisible?: string;
  page?: string;
  size?: string;
}

interface ZeroAlgorithmQuery {
  lat: string;
  lon: string;
  radius: string;
  type: string;
  userId?: string;
  excludeInvisible?: string;
  page?: string;
  size?: string;
}

export class HyperLocalDiscoveryController {
  private hyperLocalDiscoveryService: HyperLocalDiscoveryService;

  constructor() {
    this.hyperLocalDiscoveryService = new HyperLocalDiscoveryService();
  }

  async registerRoutes(server: FastifyInstance): Promise<void> {
    // Hyper-local discovery endpoint
    server.get('/discovery/hyper-local', {
      schema: {
        description: 'Discover content (people, stories, trends) within a configurable radius',
        tags: ['discovery'],
        querystring: {
          type: 'object',
          required: ['lat', 'lon', 'radius', 'type'],
          properties: {
            lat: { type: 'string', description: 'Latitude for center point' },
            lon: { type: 'string', description: 'Longitude for center point' },
            radius: { type: 'string', description: 'Radius in meters (500-5000)' },
            type: { 
              type: 'string', 
              enum: ['people', 'stories', 'trends', 'all'],
              description: 'Type of content to discover' 
            },
            userId: { type: 'string', description: 'User ID for personalization' },
            excludeInvisible: { 
              type: 'string', 
              enum: ['true', 'false'], 
              description: 'Exclude invisible profiles' 
            },
            zeroAlgorithm: { 
              type: 'string', 
              enum: ['true', 'false'], 
              description: 'Use zero-algorithm mode' 
            },
            page: { type: 'string', description: 'Page number' },
            size: { type: 'string', description: 'Page size' },
            minRadius: { type: 'string', description: 'Minimum allowed radius' },
            maxRadius: { type: 'string', description: 'Maximum allowed radius' }
          }
        },
        response: {
          200: {
            type: 'object',
            properties: {
              results: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    id: { type: 'string' },
                    type: { type: 'string' },
                    text: { type: 'string' },
                    score: { type: 'number' },
                    distance: { type: 'number' },
                    location: {
                      type: 'object',
                      properties: {
                        lat: { type: 'number' },
                        lon: { type: 'number' }
                      }
                    },
                    privacyFlags: {
                      type: 'object',
                      properties: {
                        searchVisibility: { type: 'boolean' },
                        invisibleMode: { type: 'boolean' }
                      }
                    }
                  }
                }
              },
              total: { type: 'number' },
              radiusMeters: { type: 'number' },
              centerLocation: {
                type: 'object',
                properties: {
                  lat: { type: 'number' },
                  lon: { type: 'number' }
                }
              }
            }
          }
        }
      }
    }, async (request: FastifyRequest<{ Querystring: HyperLocalDiscoveryQuery }>, reply) => {
      try {
        const { 
          lat, lon, radius, type, userId, excludeInvisible, zeroAlgorithm, 
          page, size, minRadius, maxRadius 
        } = request.query;

        const discoveryRequest = {
          userId,
          latitude: parseFloat(lat),
          longitude: parseFloat(lon),
          radiusMeters: parseInt(radius, 10),
          discoveryType: type,
          excludeInvisible: excludeInvisible === 'true',
          zeroAlgorithm: zeroAlgorithm === 'true',
          page: page ? parseInt(page, 10) : 0,
          size: size ? parseInt(size, 10) : 10,
          minRadiusMeters: minRadius ? parseInt(minRadius, 10) : undefined,
          maxRadiusMeters: maxRadius ? parseInt(maxRadius, 10) : undefined
        };

        const results = await this.hyperLocalDiscoveryService.discover(discoveryRequest);
        return reply.send(results);
      } catch (error) {
        console.error('Hyper-local discovery error:', error);
        return reply.status(500).send({ error: 'Internal server error' });
      }
    });

    // Find local people endpoint
    server.get('/discovery/local-people', {
      schema: {
        description: 'Find people with similar interests within a configurable radius',
        tags: ['discovery'],
        querystring: {
          type: 'object',
          required: ['lat', 'lon', 'radius'],
          properties: {
            lat: { type: 'string', description: 'Latitude for center point' },
            lon: { type: 'string', description: 'Longitude for center point' },
            radius: { type: 'string', description: 'Radius in meters (500-5000)' },
            userId: { type: 'string', description: 'User ID for personalization' },
            interests: { type: 'string', description: 'Comma-separated list of interests' },
            excludeInvisible: { 
              type: 'string', 
              enum: ['true', 'false'], 
              description: 'Exclude invisible profiles' 
            },
            page: { type: 'string', description: 'Page number' },
            size: { type: 'string', description: 'Page size' }
          }
        },
        response: {
          200: {
            type: 'object',
            properties: {
              results: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    id: { type: 'string' },
                    type: { type: 'string' },
                    text: { type: 'string' },
                    score: { type: 'number' },
                    distance: { type: 'number' },
                    location: {
                      type: 'object',
                      properties: {
                        lat: { type: 'number' },
                        lon: { type: 'number' }
                      }
                    },
                    privacyFlags: {
                      type: 'object',
                      properties: {
                        searchVisibility: { type: 'boolean' },
                        invisibleMode: { type: 'boolean' }
                      }
                    }
                  }
                }
              },
              total: { type: 'number' },
              radiusMeters: { type: 'number' },
              centerLocation: {
                type: 'object',
                properties: {
                  lat: { type: 'number' },
                  lon: { type: 'number' }
                }
              }
            }
          }
        }
      }
    }, async (request: FastifyRequest<{ Querystring: LocalPeopleQuery }>, reply) => {
      try {
        const { lat, lon, radius, userId, interests, excludeInvisible, page, size } = request.query;

        const discoveryRequest = {
          userId,
          latitude: parseFloat(lat),
          longitude: parseFloat(lon),
          radiusMeters: parseInt(radius, 10),
          excludeInvisible: excludeInvisible === 'true',
          page: page ? parseInt(page, 10) : 0,
          size: size ? parseInt(size, 10) : 10
        };

        // Parse interests if provided
        const interestsList = interests ? interests.split(',').map((i: string) => i.trim()) : undefined;

        const results = await this.hyperLocalDiscoveryService.findLocalPeople(discoveryRequest, interestsList);
        return reply.send(results);
      } catch (error) {
        console.error('Local people discovery error:', error);
        return reply.status(500).send({ error: 'Internal server error' });
      }
    });

    // Find local stories endpoint
    server.get('/discovery/local-stories', {
      schema: {
        description: 'Find local stories and micro-community trends within a configurable radius',
        tags: ['discovery'],
        querystring: {
          type: 'object',
          required: ['lat', 'lon', 'radius'],
          properties: {
            lat: { type: 'string', description: 'Latitude for center point' },
            lon: { type: 'string', description: 'Longitude for center point' },
            radius: { type: 'string', description: 'Radius in meters (500-5000)' },
            userId: { type: 'string', description: 'User ID for personalization' },
            storyTypes: { type: 'string', description: 'Comma-separated list of story types' },
            excludeInvisible: { 
              type: 'string', 
              enum: ['true', 'false'], 
              description: 'Exclude invisible profiles' 
            },
            page: { type: 'string', description: 'Page number' },
            size: { type: 'string', description: 'Page size' }
          }
        },
        response: {
          200: {
            type: 'object',
            properties: {
              results: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    id: { type: 'string' },
                    type: { type: 'string' },
                    text: { type: 'string' },
                    score: { type: 'number' },
                    distance: { type: 'number' },
                    location: {
                      type: 'object',
                      properties: {
                        lat: { type: 'number' },
                        lon: { type: 'number' }
                      }
                    },
                    privacyFlags: {
                      type: 'object',
                      properties: {
                        searchVisibility: { type: 'boolean' },
                        invisibleMode: { type: 'boolean' }
                      }
                    }
                  }
                }
              },
              total: { type: 'number' },
              radiusMeters: { type: 'number' },
              centerLocation: {
                type: 'object',
                properties: {
                  lat: { type: 'number' },
                  lon: { type: 'number' }
                }
              }
            }
          }
        }
      }
    }, async (request: FastifyRequest<{ Querystring: LocalStoriesQuery }>, reply) => {
      try {
        const { lat, lon, radius, userId, storyTypes, excludeInvisible, page, size } = request.query;

        const discoveryRequest = {
          userId,
          latitude: parseFloat(lat),
          longitude: parseFloat(lon),
          radiusMeters: parseInt(radius, 10),
          excludeInvisible: excludeInvisible === 'true',
          page: page ? parseInt(page, 10) : 0,
          size: size ? parseInt(size, 10) : 10
        };

        // Parse story types if provided
        const storyTypesList = storyTypes ? storyTypes.split(',').map((st: string) => st.trim()) : undefined;

        const results = await this.hyperLocalDiscoveryService.findLocalStories(discoveryRequest, storyTypesList);
        return reply.send(results);
      } catch (error) {
        console.error('Local stories discovery error:', error);
        return reply.status(500).send({ error: 'Internal server error' });
      }
    });

    // Set invisible profile mode endpoint
    server.post('/privacy/invisible-mode', {
      schema: {
        description: 'Set user\'s invisible profile mode (search visibility)',
        tags: ['privacy'],
        body: {
          type: 'object',
          required: ['userId', 'invisible'],
          properties: {
            userId: { type: 'string', description: 'User ID' },
            invisible: { type: 'boolean', description: 'Whether to set invisible mode' }
          }
        },
        response: {
          200: {
            type: 'object',
            properties: {
              success: { type: 'boolean' }
            }
          }
        }
      }
    }, async (request: FastifyRequest<{ Body: SetInvisibleModeBody }>, reply) => {
      try {
        const { userId, invisible } = request.body;

        const success = await this.hyperLocalDiscoveryService.setInvisibleMode(userId, invisible);
        return reply.send({ success });
      } catch (error) {
        console.error('Set invisible mode error:', error);
        return reply.status(500).send({ success: false, error: 'Internal server error' });
      }
    });

    // Get zero-algorithm results endpoint
    server.get('/discovery/zero-algorithm', {
      schema: {
        description: 'Get hyper-local results without any algorithmic personalization',
        tags: ['discovery'],
        querystring: {
          type: 'object',
          required: ['lat', 'lon', 'radius', 'type'],
          properties: {
            lat: { type: 'string', description: 'Latitude for center point' },
            lon: { type: 'string', description: 'Longitude for center point' },
            radius: { type: 'string', description: 'Radius in meters (500-5000)' },
            type: 'string',
            userId: { type: 'string', description: 'User ID' },
            excludeInvisible: { 
              type: 'string', 
              enum: ['true', 'false'], 
              description: 'Exclude invisible profiles' 
            },
            page: { type: 'string', description: 'Page number' },
            size: { type: 'string', description: 'Page size' }
          }
        },
        response: {
          200: {
            type: 'object',
            properties: {
              results: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    id: { type: 'string' },
                    type: { type: 'string' },
                    text: { type: 'string' },
                    score: { type: 'number' },
                    distance: { type: 'number' },
                    location: {
                      type: 'object',
                      properties: {
                        lat: { type: 'number' },
                        lon: { type: 'number' }
                      }
                    },
                    privacyFlags: {
                      type: 'object',
                      properties: {
                        searchVisibility: { type: 'boolean' },
                        invisibleMode: { type: 'boolean' }
                      }
                    }
                  }
                }
              },
              total: { type: 'number' },
              radiusMeters: { type: 'number' },
              centerLocation: {
                type: 'object',
                properties: {
                  lat: { type: 'number' },
                  lon: { type: 'number' }
                }
              }
            }
          }
        }
      }
    }, async (request: FastifyRequest<{ Querystring: ZeroAlgorithmQuery }>, reply) => {
      try {
        const { lat, lon, radius, type, userId, excludeInvisible, page, size } = request.query;

        const discoveryRequest = {
          userId,
          latitude: parseFloat(lat),
          longitude: parseFloat(lon),
          radiusMeters: parseInt(radius, 10),
          discoveryType: type as 'people' | 'stories' | 'trends' | 'all',
          excludeInvisible: excludeInvisible === 'true',
          page: page ? parseInt(page, 10) : 0,
          size: size ? parseInt(size, 10) : 10
        };

        const results = await this.hyperLocalDiscoveryService.getZeroAlgorithmResults(discoveryRequest);
        return reply.send(results);
      } catch (error) {
        console.error('Zero-algorithm results error:', error);
        return reply.status(500).send({ error: 'Internal server error' });
      }
    });
  }
}