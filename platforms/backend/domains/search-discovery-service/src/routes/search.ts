import { FastifyPluginAsync } from 'fastify';
import fp from 'fastify-plugin';
import Joi from 'joi';
import { SearchRepository } from '../repositories/SearchRepository';
import { SearchQuery } from '../models';

const searchRoutes: FastifyPluginAsync = async (fastify) => {
  const searchRepository = new SearchRepository();

  // Perform a search
  fastify.post('/search', {
    schema: {
      description: 'Perform a search across all content types',
      tags: ['Search'],
      body: Joi.object({
        query: Joi.string().required().min(1).max(500),
        filters: Joi.object({
          types: Joi.array().items(Joi.string().valid('user', 'content', 'post', 'story', 'product', 'event', 'group', 'hashtag')).optional(),
          authorId: Joi.string().optional(),
          dateRange: Joi.object({
            start: Joi.date().iso(),
            end: Joi.date().iso()
          }).optional(),
          tags: Joi.array().items(Joi.string()).optional(),
          privacy: Joi.string().valid('public', 'friends', 'persona_only', 'private').optional()
        }).optional(),
        sort: Joi.object({
          field: Joi.string().valid('relevance', 'date', 'popularity').default('relevance'),
          order: Joi.string().valid('asc', 'desc').default('desc')
        }).optional(),
        page: Joi.number().default(1).min(1),
        limit: Joi.number().default(20).max(100)
      }),
      response: {
        200: {
          type: 'object',
          properties: {
            success: { type: 'boolean' },
            data: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  id: { type: 'string' },
                  type: { type: 'string' },
                  title: { type: 'string' },
                  description: { type: 'string' },
                  content: { type: 'string' },
                  authorId: { type: 'string' },
                  authorName: { type: 'string' },
                  mediaUrl: { type: 'string' },
                  tags: { type: 'array', items: { type: 'string' } },
                  score: { type: 'number' },
                  createdAt: { type: 'string', format: 'date-time' },
                  updatedAt: { type: 'string', format: 'date-time' },
                  highlight: {
                    type: 'object',
                    additionalProperties: {
                      type: 'array',
                      items: { type: 'string' }
                    }
                  }
                }
              }
            },
            pagination: {
              type: 'object',
              properties: {
                page: { type: 'number' },
                limit: { type: 'number' },
                total: { type: 'number' }
              }
            }
          }
        }
      }
    }
  }, async (req, res) => {
    try {
      const searchQuery: SearchQuery = req.body as any;
      
      const results = await searchRepository.search(searchQuery);
      
      res.status(200).send({ 
        success: true, 
        data: results,
        pagination: {
          page: searchQuery.page,
          limit: searchQuery.limit,
          total: results.length // In a real implementation, this would be the total count
        }
      });
    } catch (error) {
      req.log.error(error);
      res.status(500).send({ success: false, message: 'Internal server error' });
    }
  });

  // Get search suggestions
  fastify.get('/suggestions', {
    schema: {
      description: 'Get search suggestions',
      tags: ['Search'],
      querystring: Joi.object({
        query: Joi.string().required().min(1).max(100),
        limit: Joi.number().default(10).max(50)
      }),
      response: {
        200: {
          type: 'object',
          properties: {
            success: { type: 'boolean' },
            data: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  id: { type: 'string' },
                  text: { type: 'string' },
                  type: { type: 'string' },
                  score: { type: 'number' },
                  createdAt: { type: 'string', format: 'date-time' }
                }
              }
            }
          }
        }
      }
    }
  }, async (req, res) => {
    try {
      const { query, limit } = req.query as { query: string, limit: number };
      
      const suggestions = await searchRepository.getSuggestions(query, limit);
      
      res.status(200).send({ success: true, data: suggestions });
    } catch (error) {
      req.log.error(error);
      res.status(500).send({ success: false, message: 'Internal server error' });
    }
  });

  // Get trending searches
  fastify.get('/trending', {
    schema: {
      description: 'Get trending searches',
      tags: ['Search'],
      querystring: Joi.object({
        limit: Joi.number().default(10).max(50)
      }),
      response: {
        200: {
          type: 'object',
          properties: {
            success: { type: 'boolean' },
            data: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  id: { type: 'string' },
                  text: { type: 'string' },
                  type: { type: 'string' },
                  score: { type: 'number' },
                  createdAt: { type: 'string', format: 'date-time' }
                }
              }
            }
          }
        }
      }
    }
  }, async (req, res) => {
    try {
      const { limit = 10 } = req.query as { limit?: number };
      
      const trending = await searchRepository.getTrendingSearches(limit);
      
      res.status(200).send({ success: true, data: trending });
    } catch (error) {
      req.log.error(error);
      res.status(500).send({ success: false, message: 'Internal server error' });
    }
  });

  // Index a document
  fastify.post('/index', {
    schema: {
      description: 'Index a document for search',
      tags: ['Search'],
      body: Joi.object({
        id: Joi.string().required(),
        type: Joi.string().valid('user', 'content', 'post', 'story', 'product', 'event', 'group', 'hashtag').required(),
        content: Joi.string().required(),
        metadata: Joi.object().pattern(Joi.string(), Joi.any()).required()
      }),
      response: {
        200: {
          type: 'object',
          properties: {
            success: { type: 'boolean' },
            message: { type: 'string' }
          }
        }
      }
    }
  }, async (req, res) => {
    try {
      const { id, type, content, metadata } = req.body as any;
      
      const success = await searchRepository.indexDocument({
        id,
        type,
        content,
        metadata,
        createdAt: new Date(),
        updatedAt: new Date()
      });
      
      if (success) {
        res.status(200).send({ success: true, message: 'Document indexed successfully' });
      } else {
        res.status(500).send({ success: false, message: 'Failed to index document' });
      }
    } catch (error) {
      req.log.error(error);
      res.status(500).send({ success: false, message: 'Internal server error' });
    }
  });

  // Update a document in the search index
  fastify.put('/index/:id', {
    schema: {
      description: 'Update a document in the search index',
      tags: ['Search'],
      params: Joi.object({
        id: Joi.string().required()
      }),
      body: Joi.object({
        content: Joi.string().optional(),
        metadata: Joi.object().pattern(Joi.string(), Joi.any()).optional()
      }),
      response: {
        200: {
          type: 'object',
          properties: {
            success: { type: 'boolean' },
            message: { type: 'string' }
          }
        }
      }
    }
  }, async (req, res) => {
    try {
      const { id } = req.params as { id: string };
      const { content, metadata } = req.body as any;
      
      const success = await searchRepository.updateDocument(id, {
        content,
        metadata,
        updatedAt: new Date()
      });
      
      if (success) {
        res.status(200).send({ success: true, message: 'Document updated successfully' });
      } else {
        res.status(500).send({ success: false, message: 'Failed to update document' });
      }
    } catch (error) {
      req.log.error(error);
      res.status(500).send({ success: false, message: 'Internal server error' });
    }
  });

  // Delete a document from the search index
  fastify.delete('/index/:id', {
    schema: {
      description: 'Delete a document from the search index',
      tags: ['Search'],
      params: Joi.object({
        id: Joi.string().required()
      }),
      response: {
        200: {
          type: 'object',
          properties: {
            success: { type: 'boolean' },
            message: { type: 'string' }
          }
        }
      }
    }
  }, async (req, res) => {
    try {
      const { id } = req.params as { id: string };
      
      const success = await searchRepository.deleteDocument(id);
      
      if (success) {
        res.status(200).send({ success: true, message: 'Document deleted successfully' });
      } else {
        res.status(500).send({ success: false, message: 'Failed to delete document' });
      }
    } catch (error) {
      req.log.error(error);
      res.status(500).send({ success: false, message: 'Internal server error' });
    }
  });
};

export const searchRoutes = fp(searchRoutes);