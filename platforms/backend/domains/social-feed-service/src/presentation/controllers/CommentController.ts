import { FastifyInstance, FastifyRequest, FastifyReply } from 'fastify';
import { SocialFeedService } from '../../application/services/SocialFeedService';
import { Comment } from '../../domain/models/Comment';

interface CreateCommentRequest {
  content: string;
  parentCommentId?: string;
}

export class CommentController {
  constructor(private socialFeedService: SocialFeedService) {}

  async registerRoutes(fastify: FastifyInstance) {
    // Add a comment to a post
    fastify.post('/posts/:postId/comments', {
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
          required: ['content'],
          properties: {
            content: { type: 'string' },
            parentCommentId: { type: 'string' }
          }
        },
        response: {
          201: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              postId: { type: 'string' },
              userId: { type: 'string' },
              parentCommentId: { type: 'string' },
              content: { type: 'string' },
              likesCount: { type: 'number' },
              repliesCount: { type: 'number' },
              createdAt: { type: 'string' },
              updatedAt: { type: 'string' }
            }
          }
        }
      }
    }, async (request: FastifyRequest<{ Params: { postId: string }, Body: CreateCommentRequest, Headers: { authorization: string } }>, reply: FastifyReply) => {
      try {
        // Extract user ID from JWT token (simplified for this example)
        const userId = 'user-id-from-token'; // In a real implementation, extract from request.user or similar
        
        const comment = await this.socialFeedService.createComment(
          request.params.postId,
          userId,
          request.body.content,
          request.body.parentCommentId
        );
        
        return reply.status(201).send(comment);
      } catch (error) {
        request.log.error(error);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });

    // Get comments for a post
    fastify.get('/posts/:postId/comments', {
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
              data: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    id: { type: 'string' },
                    postId: { type: 'string' },
                    userId: { type: 'string' },
                    parentCommentId: { type: 'string' },
                    content: { type: 'string' },
                    likesCount: { type: 'number' },
                    repliesCount: { type: 'number' },
                    createdAt: { type: 'string' },
                    updatedAt: { type: 'string' }
                  }
                }
              }
            }
          }
        }
      }
    }, async (request: FastifyRequest<{ Params: { postId: string } }>, reply: FastifyReply) => {
      try {
        const comments = await this.socialFeedService.getCommentsByPostId(request.params.postId);
        
        return reply.send({
          data: comments
        });
      } catch (error) {
        request.log.error(error);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });

    // Update a comment
    fastify.put('/comments/:commentId', {
      schema: {
        params: {
          type: 'object',
          required: ['commentId'],
          properties: {
            commentId: { type: 'string' }
          }
        },
        body: {
          type: 'object',
          properties: {
            content: { type: 'string' }
          }
        },
        response: {
          200: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              postId: { type: 'string' },
              userId: { type: 'string' },
              parentCommentId: { type: 'string' },
              content: { type: 'string' },
              likesCount: { type: 'number' },
              repliesCount: { type: 'number' },
              createdAt: { type: 'string' },
              updatedAt: { type: 'string' }
            }
          }
        }
      }
    }, async (request: FastifyRequest<{ Params: { commentId: string }, Body: { content?: string }, Headers: { authorization: string } }>, reply: FastifyReply) => {
      try {
        // Extract user ID from JWT token (simplified for this example)
        const userId = 'user-id-from-token'; // In a real implementation, extract from request.user or similar
        
        // In a real implementation, we would check if the user is authorized to update this comment
        const comment = await this.socialFeedService.updateComment(request.params.commentId, {
          content: request.body.content
        });
        
        return reply.send(comment);
      } catch (error) {
        request.log.error(error);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });

    // Delete a comment
    fastify.delete('/comments/:commentId', {
      schema: {
        params: {
          type: 'object',
          required: ['commentId'],
          properties: {
            commentId: { type: 'string' }
          }
        },
        response: {
          204: {
            type: 'null'
          }
        }
      }
    }, async (request: FastifyRequest<{ Params: { commentId: string }, Headers: { authorization: string } }>, reply: FastifyReply) => {
      try {
        // Extract user ID from JWT token (simplified for this example)
        const userId = 'user-id-from-token'; // In a real implementation, extract from request.user or similar
        
        // In a real implementation, we would check if the user is authorized to delete this comment
        await this.socialFeedService.deleteComment(request.params.commentId);
        
        return reply.status(204).send();
      } catch (error) {
        request.log.error(error);
        return reply.status(500).send({ error: 'Internal Server Error' });
      }
    });
  }
}