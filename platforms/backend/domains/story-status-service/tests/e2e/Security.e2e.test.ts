import request from 'supertest';

describe('Security E2E', () => {
  const baseUrl = process.env.TEST_BASE_URL || 'http://localhost:3000';
  
  describe('Story Blocking Flow', () => {
    let storyId: string;
    
    it('should block a story', async () => {
      // In a real implementation, we would first create a story
      storyId = 'test-story-id';
      
      const response = await request(baseUrl)
        .post(`/stories/${storyId}/block`)
        .set('Authorization', 'Bearer test-jwt-token')
        .send();
      
      expect(response.status).toBe(200);
      expect(response.body.message).toBe('Story blocked successfully');
    });
    
    it('should prevent blocked stories from being viewed', async () => {
      // In a real implementation, we would verify that blocked stories
      // cannot be accessed by users who don't own them
      const response = await request(baseUrl)
        .get(`/stories/${storyId}`)
        .set('Authorization', 'Bearer different-user-jwt-token')
        .send();
      
      // Depending on implementation, this could return 404 or 403
      expect([403, 404]).toContain(response.status);
    });
    
    it('should unblock a story', async () => {
      const response = await request(baseUrl)
        .post(`/stories/${storyId}/unblock`)
        .set('Authorization', 'Bearer test-jwt-token')
        .send();
      
      expect(response.status).toBe(200);
      expect(response.body.message).toBe('Story unblocked successfully');
    });
  });

  describe('Rate Limiting', () => {
    it('should enforce rate limiting on story interactions', async () => {
      // In a real implementation, we would make multiple rapid requests
      // to trigger rate limiting
      const storyId = 'test-story-id';
      
      // Make a burst of requests to trigger rate limiting
      const promises: Array<Promise<any>> = [];
      for (let i = 0; i < 250; i++) {
        const promise = request(baseUrl)
          .post(`/stories/${storyId}/interact`)
          .set('Authorization', 'Bearer test-jwt-token')
          .send({
            type: 'view',
            data: { viewSeconds: 1 }
          });
        promises.push(promise);
      }
      
      const responses = await Promise.all(promises);
      
      // Some requests should be rate limited (429)
      const rateLimitedResponses = responses.filter((res: any) => res && res.status === 429);
      expect(rateLimitedResponses.length).toBeGreaterThan(0);
    });
  });

  describe('Input Validation', () => {
    it('should reject invalid story upload requests', async () => {
      const response = await request(baseUrl)
        .post('/stories/upload-init')
        .set('Authorization', 'Bearer test-jwt-token')
        .send({
          type: 'invalid_type',
          size: -100, // Invalid size
          mimeType: 'text/plain'
        });
      
      expect(response.status).toBe(400);
      expect(response.body.error).toBe('Bad Request');
    });
    
    it('should reject invalid draft creation requests', async () => {
      const response = await request(baseUrl)
        .post('/editor/drafts')
        .set('Authorization', 'Bearer test-jwt-token')
        .send({
          spec: null // Invalid spec
        });
      
      expect(response.status).toBe(400);
      expect(response.body.error).toBe('Bad Request');
    });
  });

  describe('Authentication', () => {
    it('should reject requests without authentication', async () => {
      const response = await request(baseUrl)
        .post('/stories/upload-init')
        .send({
          type: 'image',
          size: 1024
        });
      
      expect(response.status).toBe(401);
      expect(response.body.error).toBe('Unauthorized');
    });
    
    it('should reject requests with invalid authentication', async () => {
      const response = await request(baseUrl)
        .post('/stories/upload-init')
        .set('Authorization', 'Bearer invalid-token')
        .send({
          type: 'image',
          size: 1024
        });
      
      expect(response.status).toBe(401);
      expect(response.body.error).toBe('Unauthorized');
    });
  });

  describe('Security Headers', () => {
    it('should include security headers in responses', async () => {
      const response = await request(baseUrl)
        .get('/health')
        .send();
      
      expect(response.status).toBe(200);
      expect(response.headers['x-content-type-options']).toBe('nosniff');
      expect(response.headers['x-frame-options']).toBe('DENY');
      expect(response.headers['x-xss-protection']).toBe('1; mode=block');
    });
  });
});