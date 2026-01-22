import { FastifyInstance } from 'fastify';
import { build } from '../../src/main';

describe('QuestionController E2E', () => {
  let app: FastifyInstance;

  beforeAll(async () => {
    app = await build();
    await app.ready();
  });

  afterAll(async () => {
    await app.close();
  });

  describe('POST /qa/questions', () => {
    it('should create a question with valid input', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/qa/questions',
        headers: {
          authorization: 'Bearer valid-jwt-token'
        },
        payload: {
          title: 'Test Question',
          body: 'This is a test question',
          topics: ['test']
        }
      });

      expect(response.statusCode).toBe(201);
      const question = JSON.parse(response.body);
      expect(question.title).toBe('Test Question');
      expect(question.body).toBe('This is a test question');
      expect(question.topics).toEqual(['test']);
    });

    it('should return 400 for invalid input', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/qa/questions',
        headers: {
          authorization: 'Bearer valid-jwt-token'
        },
        payload: {
          title: '',
          body: 'This is a test question',
          topics: ['test']
        }
      });

      expect(response.statusCode).toBe(400);
    });
  });

  describe('GET /qa/questions/:id', () => {
    it('should retrieve a question by ID', async () => {
      // First create a question
      const createResponse = await app.inject({
        method: 'POST',
        url: '/qa/questions',
        headers: {
          authorization: 'Bearer valid-jwt-token'
        },
        payload: {
          title: 'Test Question',
          body: 'This is a test question',
          topics: ['test']
        }
      });

      expect(createResponse.statusCode).toBe(201);
      const createdQuestion = JSON.parse(createResponse.body);
      
      // Then retrieve it
      const response = await app.inject({
        method: 'GET',
        url: `/qa/questions/${createdQuestion.id}`,
        headers: {
          authorization: 'Bearer valid-jwt-token'
        }
      });

      expect(response.statusCode).toBe(200);
      const question = JSON.parse(response.body);
      expect(question.id).toBe(createdQuestion.id);
      expect(question.title).toBe('Test Question');
    });

    it('should return 404 for non-existent question', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/qa/questions/non-existent-id',
        headers: {
          authorization: 'Bearer valid-jwt-token'
        }
      });

      expect(response.statusCode).toBe(404);
    });
  });

  describe('PATCH /qa/questions/:id', () => {
    it('should update a question with valid input', async () => {
      // First create a question
      const createResponse = await app.inject({
        method: 'POST',
        url: '/qa/questions',
        headers: {
          authorization: 'Bearer valid-jwt-token'
        },
        payload: {
          title: 'Original Question',
          body: 'This is the original question',
          topics: ['original']
        }
      });

      expect(createResponse.statusCode).toBe(201);
      const createdQuestion = JSON.parse(createResponse.body);
      
      // Then update it
      const response = await app.inject({
        method: 'PATCH',
        url: `/qa/questions/${createdQuestion.id}`,
        headers: {
          authorization: 'Bearer valid-jwt-token'
        },
        payload: {
          title: 'Updated Question'
        }
      });

      expect(response.statusCode).toBe(200);
      const question = JSON.parse(response.body);
      expect(question.title).toBe('Updated Question');
      expect(question.body).toBe('This is the original question'); // Should remain unchanged
    });

    it('should return 404 for non-existent question', async () => {
      const response = await app.inject({
        method: 'PATCH',
        url: '/qa/questions/non-existent-id',
        headers: {
          authorization: 'Bearer valid-jwt-token'
        },
        payload: {
          title: 'Updated Question'
        }
      });

      expect(response.statusCode).toBe(404);
    });
  });

  describe('DELETE /qa/questions/:id', () => {
    it('should delete a question', async () => {
      // First create a question
      const createResponse = await app.inject({
        method: 'POST',
        url: '/qa/questions',
        headers: {
          authorization: 'Bearer valid-jwt-token'
        },
        payload: {
          title: 'Test Question',
          body: 'This is a test question',
          topics: ['test']
        }
      });

      expect(createResponse.statusCode).toBe(201);
      const createdQuestion = JSON.parse(createResponse.body);
      
      // Then delete it
      const response = await app.inject({
        method: 'DELETE',
        url: `/qa/questions/${createdQuestion.id}`,
        headers: {
          authorization: 'Bearer valid-jwt-token'
        }
      });

      expect(response.statusCode).toBe(204);
    });

    it('should return 404 for non-existent question', async () => {
      const response = await app.inject({
        method: 'DELETE',
        url: '/qa/questions/non-existent-id',
        headers: {
          authorization: 'Bearer valid-jwt-token'
        }
      });

      expect(response.statusCode).toBe(404);
    });
  });

  describe('GET /qa/questions', () => {
    it('should search questions', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/qa/questions?q=test',
        headers: {
          authorization: 'Bearer valid-jwt-token'
        }
      });

      expect(response.statusCode).toBe(200);
      const questions = JSON.parse(response.body);
      expect(Array.isArray(questions)).toBe(true);
    });

    it('should return 400 for empty query', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/qa/questions?q=',
        headers: {
          authorization: 'Bearer valid-jwt-token'
        }
      });

      expect(response.statusCode).toBe(400);
    });
  });

  describe('GET /qa/:id/summary', () => {
    it('should generate a summary for a question', async () => {
      // First create a question
      const createResponse = await app.inject({
        method: 'POST',
        url: '/qa/questions',
        headers: {
          authorization: 'Bearer valid-jwt-token'
        },
        payload: {
          title: 'Test Question',
          body: 'This is a test question that needs a summary',
          topics: ['test']
        }
      });

      expect(createResponse.statusCode).toBe(201);
      const createdQuestion = JSON.parse(createResponse.body);
      
      // Then generate a summary
      const response = await app.inject({
        method: 'GET',
        url: `/qa/${createdQuestion.id}/summary`,
        headers: {
          authorization: 'Bearer valid-jwt-token'
        }
      });

      expect(response.statusCode).toBe(200);
      const summary = JSON.parse(response.body);
      expect(summary.questionId).toBe(createdQuestion.id);
      expect(typeof summary.summary).toBe('string');
    });

    it('should return 404 for non-existent question', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/qa/non-existent-id/summary',
        headers: {
          authorization: 'Bearer valid-jwt-token'
        }
      });

      expect(response.statusCode).toBe(404);
    });
  });
});