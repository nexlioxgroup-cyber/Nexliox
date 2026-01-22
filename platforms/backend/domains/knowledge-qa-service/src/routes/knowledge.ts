import { FastifyInstance } from 'fastify';
import fp from 'fastify-plugin';
import Joi from 'joi';
import { KnowledgeRepository } from '../repositories/KnowledgeRepository';
import { logger } from '../utils/logger';

// Initialize repositories
const knowledgeRepository = new KnowledgeRepository();

// Define route plugin
export const knowledgeRoutes = fp(async (fastify: FastifyInstance<any, any, any, any, any, any, any, any>) => {
  // Create question
  fastify.post('/questions', {
    schema: {
      description: 'Create a new question',
      tags: ['Knowledge'],
      body: Joi.object({
        title: Joi.string().required().max(200),
        content: Joi.string().required().max(5000),
        categoryId: Joi.string().optional(),
        tags: Joi.array().items(Joi.string()).max(10).default([]),
        status: Joi.string().valid('draft', 'published').default('published'),
        isPinned: Joi.boolean().default(false),
        isFeatured: Joi.boolean().default(false),
        isLocked: Joi.boolean().default(false)
      }),
      response: {
        201: {
          type: 'object',
          properties: {
            success: { type: 'boolean' },
            data: {
              type: 'object',
              properties: {
                id: { type: 'string' },
                title: { type: 'string' },
                content: { type: 'string' },
                authorId: { type: 'string' },
                authorName: { type: 'string' },
                categoryId: { type: 'string' },
                tags: { type: 'array', items: { type: 'string' } },
                status: { type: 'string', enum: ['draft', 'published', 'archived', 'deleted'] },
                isAnswered: { type: 'boolean' },
                isResolved: { type: 'boolean' },
                viewsCount: { type: 'number' },
                upvotesCount: { type: 'number' },
                downvotesCount: { type: 'number' },
                answersCount: { type: 'number' },
                commentsCount: { type: 'number' },
                isPinned: { type: 'boolean' },
                isFeatured: { type: 'boolean' },
                isLocked: { type: 'boolean' },
                acceptedAnswerId: { type: 'string' },
                createdAt: { type: 'string', format: 'date-time' },
                updatedAt: { type: 'string', format: 'date-time' },
                deletedAt: { type: 'string', format: 'date-time' }
              }
            }
          }
        }
      }
    }
  }, async (req: any, res: any) => {
    try {
      const questionData = req.body as any;
      questionData.authorId = req.user?.id; // Assuming user is authenticated
      questionData.authorName = req.user?.name || req.user?.username;
      
      const question = await knowledgeRepository.createQuestion(questionData);
      res.status(201).send({ success: true, data: question });
    } catch (error) {
      logger.error('Error creating question:', error);
      res.status(500).send({ success: false, message: 'Internal server error' });
    }
  });

  // Get question by ID
  fastify.get('/questions/:questionId', {
    schema: {
      description: 'Get question by ID',
      tags: ['Knowledge'],
      params: Joi.object({
        questionId: Joi.string().required()
      }),
      response: {
        200: {
          type: 'object',
          properties: {
            success: { type: 'boolean' },
            data: {
              type: 'object',
              properties: {
                id: { type: 'string' },
                title: { type: 'string' },
                content: { type: 'string' },
                authorId: { type: 'string' },
                authorName: { type: 'string' },
                categoryId: { type: 'string' },
                tags: { type: 'array', items: { type: 'string' } },
                status: { type: 'string', enum: ['draft', 'published', 'archived', 'deleted'] },
                isAnswered: { type: 'boolean' },
                isResolved: { type: 'boolean' },
                viewsCount: { type: 'number' },
                upvotesCount: { type: 'number' },
                downvotesCount: { type: 'number' },
                answersCount: { type: 'number' },
                commentsCount: { type: 'number' },
                isPinned: { type: 'boolean' },
                isFeatured: { type: 'boolean' },
                isLocked: { type: 'boolean' },
                acceptedAnswerId: { type: 'string' },
                createdAt: { type: 'string', format: 'date-time' },
                updatedAt: { type: 'string', format: 'date-time' },
                deletedAt: { type: 'string', format: 'date-time' }
              }
            }
          }
        }
      }
    }
  }, async (req: any, res: any) => {
    try {
      const { questionId } = req.params as { questionId: string };
      
      // Increment view count
      await knowledgeRepository.incrementQuestionViews(questionId);
      
      const question = await knowledgeRepository.getQuestionById(questionId);
      
      if (!question) {
        res.status(404).send({ success: false, message: 'Question not found' });
        return;
      }
      
      res.status(200).send({ success: true, data: question });
    } catch (error) {
      logger.error('Error getting question:', error);
      res.status(500).send({ success: false, message: 'Internal server error' });
    }
  });

  // Update question
  fastify.put('/questions/:questionId', {
    schema: {
      description: 'Update a question',
      tags: ['Knowledge'],
      params: Joi.object({
        questionId: Joi.string().required()
      }),
      body: Joi.object({
        title: Joi.string().optional().max(200),
        content: Joi.string().optional().max(5000),
        categoryId: Joi.string().optional(),
        tags: Joi.array().items(Joi.string()).max(10).optional(),
        status: Joi.string().valid('draft', 'published', 'archived', 'deleted').optional(),
        isPinned: Joi.boolean().optional(),
        isFeatured: Joi.boolean().optional(),
        isLocked: Joi.boolean().optional()
      }),
      response: {
        200: {
          type: 'object',
          properties: {
            success: { type: 'boolean' },
            data: {
              type: 'object',
              properties: {
                id: { type: 'string' },
                title: { type: 'string' },
                content: { type: 'string' },
                authorId: { type: 'string' },
                authorName: { type: 'string' },
                categoryId: { type: 'string' },
                tags: { type: 'array', items: { type: 'string' } },
                status: { type: 'string', enum: ['draft', 'published', 'archived', 'deleted'] },
                isAnswered: { type: 'boolean' },
                isResolved: { type: 'boolean' },
                viewsCount: { type: 'number' },
                upvotesCount: { type: 'number' },
                downvotesCount: { type: 'number' },
                answersCount: { type: 'number' },
                commentsCount: { type: 'number' },
                isPinned: { type: 'boolean' },
                isFeatured: { type: 'boolean' },
                isLocked: { type: 'boolean' },
                acceptedAnswerId: { type: 'string' },
                createdAt: { type: 'string', format: 'date-time' },
                updatedAt: { type: 'string', format: 'date-time' },
                deletedAt: { type: 'string', format: 'date-time' }
              }
            }
          }
        }
      }
    }
  }, async (req: any, res: any) => {
    try {
      const { questionId } = req.params as { questionId: string };
      const questionData = req.body as any;
      
      const question = await knowledgeRepository.updateQuestion(questionId, questionData);
      
      if (!question) {
        res.status(404).send({ success: false, message: 'Question not found' });
        return;
      }
      
      res.status(200).send({ success: true, data: question });
    } catch (error) {
      logger.error('Error updating question:', error);
      res.status(500).send({ success: false, message: 'Internal server error' });
    }
  });

  // Delete question
  fastify.delete('/questions/:questionId', {
    schema: {
      description: 'Delete a question',
      tags: ['Knowledge'],
      params: Joi.object({
        questionId: Joi.string().required()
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
  }, async (req: any, res: any) => {
    try {
      const { questionId } = req.params as { questionId: string };
      
      const deleted = await knowledgeRepository.deleteQuestion(questionId);
      
      if (!deleted) {
        res.status(404).send({ success: false, message: 'Question not found' });
        return;
      }
      
      res.status(200).send({ success: true, message: 'Question deleted successfully' });
    } catch (error) {
      logger.error('Error deleting question:', error);
      res.status(500).send({ success: false, message: 'Internal server error' });
    }
  });

  // Create answer
  fastify.post('/questions/:questionId/answers', {
    schema: {
      description: 'Create a new answer for a question',
      tags: ['Knowledge'],
      params: Joi.object({
        questionId: Joi.string().required()
      }),
      body: Joi.object({
        content: Joi.string().required().max(10000),
        isPinned: Joi.boolean().default(false),
        isOfficial: Joi.boolean().default(false)
      }),
      response: {
        201: {
          type: 'object',
          properties: {
            success: { type: 'boolean' },
            data: {
              type: 'object',
              properties: {
                id: { type: 'string' },
                questionId: { type: 'string' },
                content: { type: 'string' },
                authorId: { type: 'string' },
                authorName: { type: 'string' },
                isAccepted: { type: 'boolean' },
                upvotesCount: { type: 'number' },
                downvotesCount: { type: 'number' },
                commentsCount: { type: 'number' },
                isPinned: { type: 'boolean' },
                isOfficial: { type: 'boolean' },
                createdAt: { type: 'string', format: 'date-time' },
                updatedAt: { type: 'string', format: 'date-time' },
                deletedAt: { type: 'string', format: 'date-time' }
              }
            }
          }
        }
      }
    }
  }, async (req: any, res: any) => {
    try {
      const { questionId } = req.params as { questionId: string };
      const answerData = req.body as any;
      answerData.questionId = questionId;
      answerData.authorId = req.user?.id; // Assuming user is authenticated
      answerData.authorName = req.user?.name || req.user?.username;
      answerData.isAccepted = false;
      
      const answer = await knowledgeRepository.createAnswer(answerData);
      res.status(201).send({ success: true, data: answer });
    } catch (error) {
      logger.error('Error creating answer:', error);
      res.status(500).send({ success: false, message: 'Internal server error' });
    }
  });

  // Get answers by question
  fastify.get('/questions/:questionId/answers', {
    schema: {
      description: 'Get all answers for a question',
      tags: ['Knowledge'],
      params: Joi.object({
        questionId: Joi.string().required()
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
                  questionId: { type: 'string' },
                  content: { type: 'string' },
                  authorId: { type: 'string' },
                  authorName: { type: 'string' },
                  isAccepted: { type: 'boolean' },
                  upvotesCount: { type: 'number' },
                  downvotesCount: { type: 'number' },
                  commentsCount: { type: 'number' },
                  isPinned: { type: 'boolean' },
                  isOfficial: { type: 'boolean' },
                  createdAt: { type: 'string', format: 'date-time' },
                  updatedAt: { type: 'string', format: 'date-time' },
                  deletedAt: { type: 'string', format: 'date-time' }
                }
              }
            }
          }
        }
      }
    }
  }, async (req: any, res: any) => {
    try {
      const { questionId } = req.params as { questionId: string };
      
      const answers = await knowledgeRepository.getAnswersByQuestion(questionId);
      res.status(200).send({ success: true, data: answers });
    } catch (error) {
      logger.error('Error getting answers:', error);
      res.status(500).send({ success: false, message: 'Internal server error' });
    }
  });

  // Update answer
  fastify.put('/answers/:answerId', {
    schema: {
      description: 'Update an answer',
      tags: ['Knowledge'],
      params: Joi.object({
        answerId: Joi.string().required()
      }),
      body: Joi.object({
        content: Joi.string().optional().max(10000),
        isPinned: Joi.boolean().optional(),
        isOfficial: Joi.boolean().optional()
      }),
      response: {
        200: {
          type: 'object',
          properties: {
            success: { type: 'boolean' },
            data: {
              type: 'object',
              properties: {
                id: { type: 'string' },
                questionId: { type: 'string' },
                content: { type: 'string' },
                authorId: { type: 'string' },
                authorName: { type: 'string' },
                isAccepted: { type: 'boolean' },
                upvotesCount: { type: 'number' },
                downvotesCount: { type: 'number' },
                commentsCount: { type: 'number' },
                isPinned: { type: 'boolean' },
                isOfficial: { type: 'boolean' },
                createdAt: { type: 'string', format: 'date-time' },
                updatedAt: { type: 'string', format: 'date-time' },
                deletedAt: { type: 'string', format: 'date-time' }
              }
            }
          }
        }
      }
    }
  }, async (req: any, res: any) => {
    try {
      const { answerId } = req.params as { answerId: string };
      const answerData = req.body as any;
      
      const answer = await knowledgeRepository.updateAnswer(answerId, answerData);
      
      if (!answer) {
        res.status(404).send({ success: false, message: 'Answer not found' });
        return;
      }
      
      res.status(200).send({ success: true, data: answer });
    } catch (error) {
      logger.error('Error updating answer:', error);
      res.status(500).send({ success: false, message: 'Internal server error' });
    }
  });

  // Accept answer
  fastify.post('/answers/:answerId/accept', {
    schema: {
      description: 'Accept an answer as the best answer for a question',
      tags: ['Knowledge'],
      params: Joi.object({
        answerId: Joi.string().required()
      }),
      body: Joi.object({
        questionId: Joi.string().required()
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
  }, async (req: any, res: any) => {
    try {
      const { answerId } = req.params as { answerId: string };
      const { questionId } = req.body as { questionId: string };
      
      const accepted = await knowledgeRepository.acceptAnswer(answerId, questionId);
      
      if (!accepted) {
        res.status(404).send({ success: false, message: 'Answer not found' });
        return;
      }
      
      res.status(200).send({ success: true, message: 'Answer accepted successfully' });
    } catch (error) {
      logger.error('Error accepting answer:', error);
      res.status(500).send({ success: false, message: 'Internal server error' });
    }
  });

  // Create comment
  fastify.post('/comments', {
    schema: {
      description: 'Create a new comment',
      tags: ['Knowledge'],
      body: Joi.object({
        parentId: Joi.string().required(),
        parentType: Joi.string().valid('question', 'answer').required(),
        content: Joi.string().required().max(1000),
        isPinned: Joi.boolean().default(false),
        isOfficial: Joi.boolean().default(false)
      }),
      response: {
        201: {
          type: 'object',
          properties: {
            success: { type: 'boolean' },
            data: {
              type: 'object',
              properties: {
                id: { type: 'string' },
                parentId: { type: 'string' },
                parentType: { type: 'string', enum: ['question', 'answer'] },
                content: { type: 'string' },
                authorId: { type: 'string' },
                authorName: { type: 'string' },
                upvotesCount: { type: 'number' },
                downvotesCount: { type: 'number' },
                isPinned: { type: 'boolean' },
                isOfficial: { type: 'boolean' },
                createdAt: { type: 'string', format: 'date-time' },
                updatedAt: { type: 'string', format: 'date-time' },
                deletedAt: { type: 'string', format: 'date-time' }
              }
            }
          }
        }
      }
    }
  }, async (req: any, res: any) => {
    try {
      const commentData = req.body as any;
      commentData.authorId = req.user?.id; // Assuming user is authenticated
      commentData.authorName = req.user?.name || req.user?.username;
      
      const comment = await knowledgeRepository.createComment(commentData);
      res.status(201).send({ success: true, data: comment });
    } catch (error) {
      logger.error('Error creating comment:', error);
      res.status(500).send({ success: false, message: 'Internal server error' });
    }
  });

  // Get comments by parent
  fastify.get('/:parentType/:parentId/comments', {
    schema: {
      description: 'Get all comments for a question or answer',
      tags: ['Knowledge'],
      params: Joi.object({
        parentType: Joi.string().valid('question', 'answer').required(),
        parentId: Joi.string().required()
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
                  parentId: { type: 'string' },
                  parentType: { type: 'string', enum: ['question', 'answer'] },
                  content: { type: 'string' },
                  authorId: { type: 'string' },
                  authorName: { type: 'string' },
                  upvotesCount: { type: 'number' },
                  downvotesCount: { type: 'number' },
                  isPinned: { type: 'boolean' },
                  isOfficial: { type: 'boolean' },
                  createdAt: { type: 'string', format: 'date-time' },
                  updatedAt: { type: 'string', format: 'date-time' },
                  deletedAt: { type: 'string', format: 'date-time' }
                }
              }
            }
          }
        }
      }
    }
  }, async (req: any, res: any) => {
    try {
      const { parentType, parentId } = req.params as { parentType: 'question' | 'answer'; parentId: string };
      
      const comments = await knowledgeRepository.getCommentsByParent(parentId, parentType);
      res.status(200).send({ success: true, data: comments });
    } catch (error) {
      logger.error('Error getting comments:', error);
      res.status(500).send({ success: false, message: 'Internal server error' });
    }
  });

  // Create question category
  fastify.post('/categories', {
    schema: {
      description: 'Create a new question category',
      tags: ['Knowledge'],
      body: Joi.object({
        name: Joi.string().required().max(100),
        description: Joi.string().optional().max(500),
        icon: Joi.string().optional(),
        color: Joi.string().default('#007bff'),
        parentCategoryId: Joi.string().optional(),
        isDefault: Joi.boolean().default(false)
      }),
      response: {
        201: {
          type: 'object',
          properties: {
            success: { type: 'boolean' },
            data: {
              type: 'object',
              properties: {
                id: { type: 'string' },
                name: { type: 'string' },
                description: { type: 'string' },
                icon: { type: 'string' },
                color: { type: 'string' },
                parentCategoryId: { type: 'string' },
                isDefault: { type: 'boolean' },
                questionCount: { type: 'number' },
                createdAt: { type: 'string', format: 'date-time' },
                updatedAt: { type: 'string', format: 'date-time' }
              }
            }
          }
        }
      }
    }
  }, async (req: any, res: any) => {
    try {
      const categoryData = req.body as any;
      
      const category = await knowledgeRepository.createQuestionCategory(categoryData);
      res.status(201).send({ success: true, data: category });
    } catch (error) {
      logger.error('Error creating category:', error);
      res.status(500).send({ success: false, message: 'Internal server error' });
    }
  });

  // Get all question categories
  fastify.get('/categories', {
    schema: {
      description: 'Get all question categories',
      tags: ['Knowledge'],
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
                  name: { type: 'string' },
                  description: { type: 'string' },
                  icon: { type: 'string' },
                  color: { type: 'string' },
                  parentCategoryId: { type: 'string' },
                  isDefault: { type: 'boolean' },
                  questionCount: { type: 'number' },
                  createdAt: { type: 'string', format: 'date-time' },
                  updatedAt: { type: 'string', format: 'date-time' }
                }
              }
            }
          }
        }
      }
    }
  }, async (req: any, res: any) => {
    try {
      const categories = await knowledgeRepository.getAllQuestionCategories();
      res.status(200).send({ success: true, data: categories });
    } catch (error) {
      logger.error('Error getting categories:', error);
      res.status(500).send({ success: false, message: 'Internal server error' });
    }
  });

  // Create knowledge base article
  fastify.post('/knowledge-base', {
    schema: {
      description: 'Create a new knowledge base article',
      tags: ['Knowledge'],
      body: Joi.object({
        title: Joi.string().required().max(200),
        content: Joi.string().required().max(10000),
        categoryId: Joi.string().optional(),
        tags: Joi.array().items(Joi.string()).max(10).default([]),
        status: Joi.string().valid('draft', 'published', 'archived').default('published'),
        isFeatured: Joi.boolean().default(false),
        isPinned: Joi.boolean().default(false)
      }),
      response: {
        201: {
          type: 'object',
          properties: {
            success: { type: 'boolean' },
            data: {
              type: 'object',
              properties: {
                id: { type: 'string' },
                title: { type: 'string' },
                content: { type: 'string' },
                authorId: { type: 'string' },
                authorName: { type: 'string' },
                categoryId: { type: 'string' },
                tags: { type: 'array', items: { type: 'string' } },
                status: { type: 'string', enum: ['draft', 'published', 'archived', 'deleted'] },
                isFeatured: { type: 'boolean' },
                viewsCount: { type: 'number' },
                upvotesCount: { type: 'number' },
                downvotesCount: { type: 'number' },
                isPinned: { type: 'boolean' },
                version: { type: 'number' },
                lastEditorId: { type: 'string' },
                lastEditorName: { type: 'string' },
                searchVector: { type: 'string' },
                createdAt: { type: 'string', format: 'date-time' },
                updatedAt: { type: 'string', format: 'date-time' },
                deletedAt: { type: 'string', format: 'date-time' }
              }
            }
          }
        }
      }
    }
  }, async (req: any, res: any) => {
    try {
      const articleData = req.body as any;
      articleData.authorId = req.user?.id; // Assuming user is authenticated
      articleData.authorName = req.user?.name || req.user?.username;
      articleData.lastEditorId = req.user?.id;
      articleData.lastEditorName = req.user?.name || req.user?.username;
      
      const article = await knowledgeRepository.createKnowledgeBaseArticle(articleData);
      res.status(201).send({ success: true, data: article });
    } catch (error) {
      logger.error('Error creating knowledge base article:', error);
      res.status(500).send({ success: false, message: 'Internal server error' });
    }
  });

  // Get knowledge base article by ID
  fastify.get('/knowledge-base/:articleId', {
    schema: {
      description: 'Get knowledge base article by ID',
      tags: ['Knowledge'],
      params: Joi.object({
        articleId: Joi.string().required()
      }),
      response: {
        200: {
          type: 'object',
          properties: {
            success: { type: 'boolean' },
            data: {
              type: 'object',
              properties: {
                id: { type: 'string' },
                title: { type: 'string' },
                content: { type: 'string' },
                authorId: { type: 'string' },
                authorName: { type: 'string' },
                categoryId: { type: 'string' },
                tags: { type: 'array', items: { type: 'string' } },
                status: { type: 'string', enum: ['draft', 'published', 'archived', 'deleted'] },
                isFeatured: { type: 'boolean' },
                viewsCount: { type: 'number' },
                upvotesCount: { type: 'number' },
                downvotesCount: { type: 'number' },
                isPinned: { type: 'boolean' },
                version: { type: 'number' },
                lastEditorId: { type: 'string' },
                lastEditorName: { type: 'string' },
                searchVector: { type: 'string' },
                createdAt: { type: 'string', format: 'date-time' },
                updatedAt: { type: 'string', format: 'date-time' },
                deletedAt: { type: 'string', format: 'date-time' }
              }
            }
          }
        }
      }
    }
  }, async (req: any, res: any) => {
    try {
      const { articleId } = req.params as { articleId: string };
      
      const article = await knowledgeRepository.getKnowledgeBaseArticleById(articleId);
      
      if (!article) {
        res.status(404).send({ success: false, message: 'Knowledge base article not found' });
        return;
      }
      
      res.status(200).send({ success: true, data: article });
    } catch (error) {
      logger.error('Error getting knowledge base article:', error);
      res.status(500).send({ success: false, message: 'Internal server error' });
    }
  });

  // Create FAQ
  fastify.post('/faqs', {
    schema: {
      description: 'Create a new FAQ',
      tags: ['Knowledge'],
      body: Joi.object({
        question: Joi.string().required().max(500),
        answer: Joi.string().required().max(2000),
        categoryId: Joi.string().optional(),
        tags: Joi.array().items(Joi.string()).max(10).default([]),
        priority: Joi.number().integer().min(0).max(100).default(0),
        isFeatured: Joi.boolean().default(false),
        isResolved: Joi.boolean().default(true)
      }),
      response: {
        201: {
          type: 'object',
          properties: {
            success: { type: 'boolean' },
            data: {
              type: 'object',
              properties: {
                id: { type: 'string' },
                question: { type: 'string' },
                answer: { type: 'string' },
                categoryId: { type: 'string' },
                tags: { type: 'array', items: { type: 'string' } },
                priority: { type: 'number' },
                isFeatured: { type: 'boolean' },
                viewsCount: { type: 'number' },
                upvotesCount: { type: 'number' },
                downvotesCount: { type: 'number' },
                isResolved: { type: 'boolean' },
                createdAt: { type: 'string', format: 'date-time' },
                updatedAt: { type: 'string', format: 'date-time' },
                deletedAt: { type: 'string', format: 'date-time' }
              }
            }
          }
        }
      }
    }
  }, async (req: any, res: any) => {
    try {
      const faqData = req.body as any;
      
      const faq = await knowledgeRepository.createFAQ(faqData);
      res.status(201).send({ success: true, data: faq });
    } catch (error) {
      logger.error('Error creating FAQ:', error);
      res.status(500).send({ success: false, message: 'Internal server error' });
    }
  });

  // Get all FAQs
  fastify.get('/faqs', {
    schema: {
      description: 'Get all FAQs',
      tags: ['Knowledge'],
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
                  question: { type: 'string' },
                  answer: { type: 'string' },
                  categoryId: { type: 'string' },
                  tags: { type: 'array', items: { type: 'string' } },
                  priority: { type: 'number' },
                  isFeatured: { type: 'boolean' },
                  viewsCount: { type: 'number' },
                  upvotesCount: { type: 'number' },
                  downvotesCount: { type: 'number' },
                  isResolved: { type: 'boolean' },
                  createdAt: { type: 'string', format: 'date-time' },
                  updatedAt: { type: 'string', format: 'date-time' },
                  deletedAt: { type: 'string', format: 'date-time' }
                }
              }
            }
          }
        }
      }
    }
  }, async (req: any, res: any) => {
    try {
      const faqs = await knowledgeRepository.getAllFAQs();
      res.status(200).send({ success: true, data: faqs });
    } catch (error) {
      logger.error('Error getting FAQs:', error);
      res.status(500).send({ success: false, message: 'Internal server error' });
    }
  });
});