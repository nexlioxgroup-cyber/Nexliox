import { FastifyInstance } from 'fastify';
import { build } from '../../src/main';

describe('AnswerController E2E', () => {
  let app: FastifyInstance;

  beforeAll(async () => {
    app = await build();
    await app.ready();
  });

  afterAll(async () => {
    await app.close();
  });

  describe('POST /qa/questions/:questionId/answers', () => {
    it('should create an answer with valid input', async () => {
      // First create a question
      const createQuestionResponse = await app.inject({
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

      expect(createQuestionResponse.statusCode).toBe(201);
      const createdQuestion = JSON.parse(createQuestionResponse.body);

      // Then create an answer
      const response = await app.inject({
        method: 'POST',
        url: `/qa/questions/${createdQuestion.id}/answers`,
        headers: {
          authorization: 'Bearer valid-jwt-token'
        },
        payload: {
          body: 'This is a test answer'
        }
      });

      expect(response.statusCode).toBe(201);
      const answer = JSON.parse(response.body);
      expect(answer.body).toBe('This is a test answer');
      expect(answer.questionId).toBe(createdQuestion.id);
    });

    it('should return 400 for invalid input', async () => {
      // First create a question
      const createQuestionResponse = await app.inject({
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

      expect(createQuestionResponse.statusCode).toBe(201);
      const createdQuestion = JSON.parse(createQuestionResponse.body);

      const response = await app.inject({
        method: 'POST',
        url: `/qa/questions/${createdQuestion.id}/answers`,
        headers: {
          authorization: 'Bearer valid-jwt-token'
        },
        payload: {
          body: ''
        }
      });

      expect(response.statusCode).toBe(400);
    });

    it('should return 404 for non-existent question', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/qa/questions/non-existent-id/answers',
        headers: {
          authorization: 'Bearer valid-jwt-token'
        },
        payload: {
          body: 'This is a test answer'
        }
      });

      expect(response.statusCode).toBe(404);
    });
  });

  describe('GET /qa/answers/:id', () => {
    it('should retrieve an answer by ID', async () => {
      // First create a question
      const createQuestionResponse = await app.inject({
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

      expect(createQuestionResponse.statusCode).toBe(201);
      const createdQuestion = JSON.parse(createQuestionResponse.body);

      // Then create an answer
      const createAnswerResponse = await app.inject({
        method: 'POST',
        url: `/qa/questions/${createdQuestion.id}/answers`,
        headers: {
          authorization: 'Bearer valid-jwt-token'
        },
        payload: {
          body: 'This is a test answer'
        }
      });

      expect(createAnswerResponse.statusCode).toBe(201);
      const createdAnswer = JSON.parse(createAnswerResponse.body);

      // Then retrieve the answer
      const response = await app.inject({
        method: 'GET',
        url: `/qa/answers/${createdAnswer.id}`,
        headers: {
          authorization: 'Bearer valid-jwt-token'
        }
      });

      expect(response.statusCode).toBe(200);
      const answer = JSON.parse(response.body);
      expect(answer.id).toBe(createdAnswer.id);
      expect(answer.body).toBe('This is a test answer');
    });

    it('should return 404 for non-existent answer', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/qa/answers/non-existent-id',
        headers: {
          authorization: 'Bearer valid-jwt-token'
        }
      });

      expect(response.statusCode).toBe(404);
    });
  });

  describe('PATCH /qa/answers/:id', () => {
    it('should update an answer with valid input', async () => {
      // First create a question
      const createQuestionResponse = await app.inject({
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

      expect(createQuestionResponse.statusCode).toBe(201);
      const createdQuestion = JSON.parse(createQuestionResponse.body);

      // Then create an answer
      const createAnswerResponse = await app.inject({
        method: 'POST',
        url: `/qa/questions/${createdQuestion.id}/answers`,
        headers: {
          authorization: 'Bearer valid-jwt-token'
        },
        payload: {
          body: 'This is the original answer'
        }
      });

      expect(createAnswerResponse.statusCode).toBe(201);
      const createdAnswer = JSON.parse(createAnswerResponse.body);

      // Then update the answer
      const response = await app.inject({
        method: 'PATCH',
        url: `/qa/answers/${createdAnswer.id}`,
        headers: {
          authorization: 'Bearer valid-jwt-token'
        },
        payload: {
          body: 'This is the updated answer'
        }
      });

      expect(response.statusCode).toBe(200);
      const answer = JSON.parse(response.body);
      expect(answer.body).toBe('This is the updated answer');
    });

    it('should return 404 for non-existent answer', async () => {
      const response = await app.inject({
        method: 'PATCH',
        url: '/qa/answers/non-existent-id',
        headers: {
          authorization: 'Bearer valid-jwt-token'
        },
        payload: {
          body: 'This is the updated answer'
        }
      });

      expect(response.statusCode).toBe(404);
    });
  });

  describe('DELETE /qa/answers/:id', () => {
    it('should delete an answer', async () => {
      // First create a question
      const createQuestionResponse = await app.inject({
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

      expect(createQuestionResponse.statusCode).toBe(201);
      const createdQuestion = JSON.parse(createQuestionResponse.body);

      // Then create an answer
      const createAnswerResponse = await app.inject({
        method: 'POST',
        url: `/qa/questions/${createdQuestion.id}/answers`,
        headers: {
          authorization: 'Bearer valid-jwt-token'
        },
        payload: {
          body: 'This is a test answer'
        }
      });

      expect(createAnswerResponse.statusCode).toBe(201);
      const createdAnswer = JSON.parse(createAnswerResponse.body);

      // Then delete the answer
      const response = await app.inject({
        method: 'DELETE',
        url: `/qa/answers/${createdAnswer.id}`,
        headers: {
          authorization: 'Bearer valid-jwt-token'
        }
      });

      expect(response.statusCode).toBe(204);
    });

    it('should return 404 for non-existent answer', async () => {
      const response = await app.inject({
        method: 'DELETE',
        url: '/qa/answers/non-existent-id',
        headers: {
          authorization: 'Bearer valid-jwt-token'
        }
      });

      expect(response.statusCode).toBe(404);
    });
  });

  describe('POST /qa/answers/:id/vote', () => {
    it('should vote on an answer', async () => {
      // First create a question
      const createQuestionResponse = await app.inject({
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

      expect(createQuestionResponse.statusCode).toBe(201);
      const createdQuestion = JSON.parse(createQuestionResponse.body);

      // Then create an answer
      const createAnswerResponse = await app.inject({
        method: 'POST',
        url: `/qa/questions/${createdQuestion.id}/answers`,
        headers: {
          authorization: 'Bearer valid-jwt-token'
        },
        payload: {
          body: 'This is a test answer'
        }
      });

      expect(createAnswerResponse.statusCode).toBe(201);
      const createdAnswer = JSON.parse(createAnswerResponse.body);

      // Then vote on the answer
      const response = await app.inject({
        method: 'POST',
        url: `/qa/answers/${createdAnswer.id}/vote`,
        headers: {
          authorization: 'Bearer valid-jwt-token'
        },
        payload: {
          value: 1
        }
      });

      expect(response.statusCode).toBe(200);
      const result = JSON.parse(response.body);
      expect(typeof result.newScore).toBe('number');
    });

    it('should return 404 for non-existent answer', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/qa/answers/non-existent-id/vote',
        headers: {
          authorization: 'Bearer valid-jwt-token'
        },
        payload: {
          value: 1
        }
      });

      expect(response.statusCode).toBe(404);
    });

    it('should return 400 for invalid vote value', async () => {
      // First create a question
      const createQuestionResponse = await app.inject({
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

      expect(createQuestionResponse.statusCode).toBe(201);
      const createdQuestion = JSON.parse(createQuestionResponse.body);

      // Then create an answer
      const createAnswerResponse = await app.inject({
        method: 'POST',
        url: `/qa/questions/${createdQuestion.id}/answers`,
        headers: {
          authorization: 'Bearer valid-jwt-token'
        },
        payload: {
          body: 'This is a test answer'
        }
      });

      expect(createAnswerResponse.statusCode).toBe(201);
      const createdAnswer = JSON.parse(createAnswerResponse.body);

      const response = await app.inject({
        method: 'POST',
        url: `/qa/answers/${createdAnswer.id}/vote`,
        headers: {
          authorization: 'Bearer valid-jwt-token'
        },
        payload: {
          value: 2 // Invalid vote value
        }
      });

      expect(response.statusCode).toBe(400);
    });
  });

  describe('POST /qa/answers/:id/accept', () => {
    it('should accept an answer', async () => {
      // First create a question
      const createQuestionResponse = await app.inject({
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

      expect(createQuestionResponse.statusCode).toBe(201);
      const createdQuestion = JSON.parse(createQuestionResponse.body);

      // Then create an answer
      const createAnswerResponse = await app.inject({
        method: 'POST',
        url: `/qa/questions/${createdQuestion.id}/answers`,
        headers: {
          authorization: 'Bearer valid-jwt-token'
        },
        payload: {
          body: 'This is a test answer'
        }
      });

      expect(createAnswerResponse.statusCode).toBe(201);
      const createdAnswer = JSON.parse(createAnswerResponse.body);

      // Then accept the answer
      const response = await app.inject({
        method: 'POST',
        url: `/qa/answers/${createdAnswer.id}/accept`,
        headers: {
          authorization: 'Bearer valid-jwt-token'
        }
      });

      expect(response.statusCode).toBe(200);
      const answer = JSON.parse(response.body);
      expect(answer.isAccepted).toBe(true);
    });

    it('should return 404 for non-existent answer', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/qa/answers/non-existent-id/accept',
        headers: {
          authorization: 'Bearer valid-jwt-token'
        }
      });

      expect(response.statusCode).toBe(404);
    });
  });

  describe('GET /qa/questions/:questionId/answers', () => {
    it('should retrieve answers for a question', async () => {
      // First create a question
      const createQuestionResponse = await app.inject({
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

      expect(createQuestionResponse.statusCode).toBe(201);
      const createdQuestion = JSON.parse(createQuestionResponse.body);

      // Then create an answer
      const createAnswerResponse = await app.inject({
        method: 'POST',
        url: `/qa/questions/${createdQuestion.id}/answers`,
        headers: {
          authorization: 'Bearer valid-jwt-token'
        },
        payload: {
          body: 'This is a test answer'
        }
      });

      expect(createAnswerResponse.statusCode).toBe(201);

      // Then retrieve answers for the question
      const response = await app.inject({
        method: 'GET',
        url: `/qa/questions/${createdQuestion.id}/answers`,
        headers: {
          authorization: 'Bearer valid-jwt-token'
        }
      });

      expect(response.statusCode).toBe(200);
      const answers = JSON.parse(response.body);
      expect(Array.isArray(answers)).toBe(true);
      expect(answers.length).toBe(1);
      expect(answers[0].body).toBe('This is a test answer');
    });

    it('should return empty array for question with no answers', async () => {
      // First create a question
      const createQuestionResponse = await app.inject({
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

      expect(createQuestionResponse.statusCode).toBe(201);
      const createdQuestion = JSON.parse(createQuestionResponse.body);

      // Retrieve answers for the question (should be empty)
      const response = await app.inject({
        method: 'GET',
        url: `/qa/questions/${createdQuestion.id}/answers`,
        headers: {
          authorization: 'Bearer valid-jwt-token'
        }
      });

      expect(response.statusCode).toBe(200);
      const answers = JSON.parse(response.body);
      expect(Array.isArray(answers)).toBe(true);
      expect(answers.length).toBe(0);
    });

    it('should return 404 for non-existent question', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/qa/questions/non-existent-id/answers',
        headers: {
          authorization: 'Bearer valid-jwt-token'
        }
      });

      expect(response.statusCode).toBe(404);
    });
  });
});