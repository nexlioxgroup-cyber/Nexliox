import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { SocialFeedService } from '../../application/services/SocialFeedService';
import { Post } from '../../domain/models/Post';

interface CreatePostRequest {
  content: string;
  mediaUrls?: string[];
  visibility?: 'public' | 'followers_only' | 'private';
  tags?: string[];
}

interface UpdatePostRequest {
  content?: string;
  mediaUrls?: string[];
  visibility?: 'public' | 'followers_only' | 'private';
  tags?: string[];
}

// Extend the FastifyRequest type to include user information
interface AuthenticatedRequest extends FastifyRequest {
  user?: {
    id: string;
    [key: string]: any;
  };
}

export class PostController {
  constructor(private socialFeedService: SocialFeedService) {}

  async registerRoutes(fastify: FastifyInstance) {
    // Create a new post
    fastify.post('/posts', {
      schema: {
        body: {
          type: 'object',
          required: ['content'],
          properties: {
            content: { type: 'string' },
            mediaUrls: { type: 'array', items: { type: 'string' } },
            visibility: { type: 'string', enum: ['public', 'followers_only', 'private'] },
            tags: { type: 'array', items: { type: 'string' } }
          }
        },
        response: {
          201: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              userId: { type: 'string' },
              content: { type: 'string' },
              mediaUrls: { type: 'array', items: { type: 'string' } },
              visibility: { type: 'string' },
              tags: { type: 'array', items: { type: 'string' } },
              likesCount: { type: 'number' },
              commentsCount: { type: 'number' },
              sharesCount: { type: 'number' },
              createdAt: { type: 'string' },
              updatedAt: { type: 'string' }
            }
          }
        }
      }
    }, async (request: FastifyRequest<{ Body: CreatePostRequest }>, reply: FastifyReply) => {
      try {
        // Extract user ID from JWT token
        const userId = (request as AuthenticatedRequest).user?.id;
        if (!userId) {
          return reply.status(401).send({ error: 'Unauthorized', message: 'User ID not found in token' });
        }
        
        const post = await this.socialFeedService.createPost(
          userId,
          request.body.content,
          request.body.mediaUrls,
          request.body.visibility,
          request.body.tags
        );
        
        return reply.status(201).send(post);
      } catch (error) {
        request.log.error(error);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });

    // Get a post by ID
    fastify.get('/posts/:postId', {
      schema: {
        params: {
          type: 'object',
          required: ['postId'],
          properties: {
            postId: { type: 'string' }
          }
        },
        response: {
          200: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              userId: { type: 'string' },
              content: { type: 'string' },
              mediaUrls: { type: 'array', items: { type: 'string' } },
              visibility: { type: 'string' },
              tags: { type: 'array', items: { type: 'string' } },
              likesCount: { type: 'number' },
              commentsCount: { type: 'number' },
              sharesCount: { type: 'number' },
              createdAt: { type: 'string' },
              updatedAt: { type: 'string' }
            }
          }
        }
      }
    }, async (request: FastifyRequest<{ Params: { postId: string } }>, reply: FastifyReply) => {
      try {
        const post = await this.socialFeedService.getPostById(request.params.postId);
        
        if (!post) {
          return reply.status(404).send({ error: 'Post not found' });
        }
        
        return reply.send(post);
      } catch (error) {
        request.log.error(error);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });

    // Update a post
    fastify.put('/posts/:postId', {
      schema: {
        params: {
          type: 'object',
          required: ['postId'],
          properties: {
            postId: { type: 'string' }
          }
        },
        body: {
          type: 'object',
          properties: {
            content: { type: 'string' },
            mediaUrls: { type: 'array', items: { type: 'string' } },
            visibility: { type: 'string', enum: ['public', 'followers_only', 'private'] },
            tags: { type: 'array', items: { type: 'string' } }
          }
        },
        response: {
          200: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              userId: { type: 'string' },
              content: { type: 'string' },
              mediaUrls: { type: 'array', items: { type: 'string' } },
              visibility: { type: 'string' },
              tags: { type: 'array', items: { type: 'string' } },
              likesCount: { type: 'number' },
              commentsCount: { type: 'number' },
              sharesCount: { type: 'number' },
              createdAt: { type: 'string' },
              updatedAt: { type: 'string' }
            }
          }
        }
      }
    }, async (request: FastifyRequest<{ Params: { postId: string }, Body: UpdatePostRequest }>, reply: FastifyReply) => {
      try {
        // Extract user ID from JWT token
        const userId = (request as AuthenticatedRequest).user?.id;
        if (!userId) {
          return reply.status(401).send({ error: 'Unauthorized', message: 'User ID not found in token' });
        }
        
        // Get the post to check if the user is authorized to update it
        const post = await this.socialFeedService.getPostById(request.params.postId);
        if (!post) {
          return reply.status(404).send({ error: 'Post not found' });
        }
        
        if (post.userId !== userId) {
          return reply.status(403).send({ error: 'Forbidden', message: 'You are not authorized to update this post' });
        }
        
        const updatedPost = await this.socialFeedService.updatePost(request.params.postId, request.body);
        
        return reply.send(updatedPost);
      } catch (error) {
        request.log.error(error);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });

    // Delete a post
    fastify.delete('/posts/:postId', {
      schema: {
        params: {
          type: 'object',
          required: ['postId'],
          properties: {
            postId: { type: 'string' }
          }
        },
        response: {
          204: {
            type: 'null'
          }
        }
      }
    }, async (request: FastifyRequest<{ Params: { postId: string } }>, reply: FastifyReply) => {
      try {
        // Extract user ID from JWT token
        const userId = (request as AuthenticatedRequest).user?.id;
        if (!userId) {
          return reply.status(401).send({ error: 'Unauthorized', message: 'User ID not found in token' });
        }
        
        // Get the post to check if the user is authorized to delete it
        const post = await this.socialFeedService.getPostById(request.params.postId);
        if (!post) {
          return reply.status(404).send({ error: 'Post not found' });
        }
        
        if (post.userId !== userId) {
          return reply.status(403).send({ error: 'Forbidden', message: 'You are not authorized to delete this post' });
        }
        
        await this.socialFeedService.deletePost(request.params.postId);
        
        return reply.status(204).send();
      } catch (error) {
        request.log.error(error);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });

    // Get posts by user ID
    fastify.get('/posts/user/:userId', {
      schema: {
        params: {
          type: 'object',
          required: ['userId'],
          properties: {
            userId: { type: 'string' }
          }
        },
        querystring: {
          type: 'object',
          properties: {
            limit: { type: 'number', default: 10 },
            offset: { type: 'number', default: 0 }
          }
        },
        response: {
          200: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                id: { type: 'string' },
                userId: { type: 'string' },
                content: { type: 'string' },
                mediaUrls: { type: 'array', items: { type: 'string' } },
                visibility: { type: 'string' },
                tags: { type: 'array', items: { type: 'string' } },
                likesCount: { type: 'number' },
                commentsCount: { type: 'number' },
                sharesCount: { type: 'number' },
                createdAt: { type: 'string' },
                updatedAt: { type: 'string' }
              }
            }
          }
        }
      }
    }, async (request: FastifyRequest<{ Params: { userId: string }, Querystring: { limit?: number, offset?: number } }>, reply: FastifyReply) => {
      try {
        const { userId } = request.params;
        const limit = request.query.limit || 10;
        const offset = request.query.offset || 0;
        
        const posts = await this.socialFeedService.getPostsByUserId(userId, limit, offset);
        return reply.send(posts);
      } catch (error) {
        request.log.error(error);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });

    // Get all posts with pagination
    fastify.get('/posts', {
      schema: {
        querystring: {
          type: 'object',
          properties: {
            limit: { type: 'number', default: 10 },
            offset: { type: 'number', default: 0 }
          }
        },
        response: {
          200: {
            type: 'array',
            items: {
              type: 'object',
              properties: {
                id: { type: 'string' },
                userId: { type: 'string' },
                content: { type: 'string' },
                mediaUrls: { type: 'array', items: { type: 'string' } },
                visibility: { type: 'string' },
                tags: { type: 'array', items: { type: 'string' } },
                likesCount: { type: 'number' },
                commentsCount: { type: 'number' },
                sharesCount: { type: 'number' },
                createdAt: { type: 'string' },
                updatedAt: { type: 'string' }
              }
            }
          }
        }
      }
    }, async (request: FastifyRequest<{ Querystring: { limit?: number, offset?: number } }>, reply: FastifyReply) => {
      try {
        const limit = request.query.limit || 10;
        const offset = request.query.offset || 0;
        
        const posts = await this.socialFeedService.getAllPosts(limit, offset);
        return reply.send(posts);
      } catch (error) {
        request.log.error(error);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });
  }
}