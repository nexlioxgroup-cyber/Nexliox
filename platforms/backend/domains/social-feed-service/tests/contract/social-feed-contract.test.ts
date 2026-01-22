import { describe, it, expect, beforeAll, afterAll } from '@jest/globals';
import axios from 'axios';

/**
 * Contract Tests for Social Feed Service
 * These tests validate the API contracts with external consumers
 */

describe('Social Feed Service Contract Tests', () => {
  let baseUrl: string;
  let apiKey: string;

  beforeAll(() => {
    baseUrl = process.env.SOCIAL_FEED_SERVICE_URL || 'http://localhost:3000';
    apiKey = process.env.SOCIAL_FEED_SERVICE_API_KEY || 'test-api-key';
  });

  afterAll(() => {
    // Cleanup resources
  });

  describe('Post Operations', () => {
    it('should create a new post', async () => {
      const postData = {
        content: 'This is a test post',
        mediaUrls: ['https://example.com/image.jpg'],
        visibility: 'public',
        tags: ['test', 'social']
      };

      try {
        const response = await axios.post(`${baseUrl}/posts`, postData, {
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${apiKey}`
          }
        });
        
        expect([200, 201]).toContain(response.status);
        if (response.status === 201) {
          expect(response.data).toHaveProperty('id');
          expect(response.data.content).toBe(postData.content);
          expect(response.data.mediaUrls).toEqual(postData.mediaUrls);
          expect(response.data.visibility).toBe(postData.visibility);
          expect(response.data.tags).toEqual(postData.tags);
        }
      } catch (error: any) {
        // We expect this to succeed, so if it fails, it's an actual error
        throw error;
      }
    });

    it('should retrieve a post by ID', async () => {
      // First create a post
      const postData = {
        content: 'Test post for retrieval',
        visibility: 'public'
      };

      const createResponse = await axios.post(`${baseUrl}/posts`, postData, {
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json'
        }
      });
      const postId = createResponse.data.id;

      const response = await axios.get(`${baseUrl}/posts/${postId}`, {
        headers: {
          'Authorization': `Bearer ${apiKey}`
        }
      });
      
      expect(response.status).toBe(200);
      expect(response.data.id).toBe(postId);
      expect(response.data.content).toBe(postData.content);
      expect(response.data.visibility).toBe(postData.visibility);
    });

    it('should update an existing post', async () => {
      // First create a post
      const initialPostData = {
        content: 'Initial post content',
        visibility: 'public'
      };

      const createResponse = await axios.post(`${baseUrl}/posts`, initialPostData, {
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json'
        }
      });
      const postId = createResponse.data.id;

      // Update the post
      const updatedPostData = {
        content: 'Updated post content',
        visibility: 'followers'
      };

      const response = await axios.put(`${baseUrl}/posts/${postId}`, updatedPostData, {
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json'
        }
      });
      
      expect(response.status).toBe(200);
      expect(response.data.id).toBe(postId);
      expect(response.data.content).toBe(updatedPostData.content);
      expect(response.data.visibility).toBe(updatedPostData.visibility);
      // Updated timestamp should be different from created timestamp
      expect(response.data.updatedAt).not.toBe(response.data.createdAt);
    });

    it('should delete an existing post', async () => {
      // First create a post
      const postData = {
        content: 'Post to be deleted',
        visibility: 'public'
      };

      const createResponse = await axios.post(`${baseUrl}/posts`, postData, {
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json'
        }
      });
      const postId = createResponse.data.id;

      const response = await axios.delete(`${baseUrl}/posts/${postId}`, {
        headers: {
          'Authorization': `Bearer ${apiKey}`
        }
      });
      
      expect(response.status).toBe(204);

      // Verify post is deleted
      try {
        await axios.get(`${baseUrl}/posts/${postId}`, {
          headers: {
            'Authorization': `Bearer ${apiKey}`
          }
        });
      } catch (error: any) {
        expect(error.response.status).toBe(404);
      }
    });
  });

  describe('Comments', () => {
    it('should add a comment to a post', async () => {
      // First create a post
      const postData = {
        content: 'Post for commenting',
        visibility: 'public'
      };

      const createResponse = await axios.post(`${baseUrl}/posts`, postData, {
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json'
        }
      });
      const postId = createResponse.data.id;

      // Add a comment
      const commentData = {
        content: 'This is a test comment'
      };

      const response = await axios.post(`${baseUrl}/posts/${postId}/comments`, commentData, {
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json'
        }
      });
      
      expect(response.status).toBe(201);
      expect(response.data).toHaveProperty('id');
      expect(response.data.postId).toBe(postId);
      expect(response.data.content).toBe(commentData.content);
      expect(response.data).toHaveProperty('createdAt');
    });
  });

  describe('Likes', () => {
    it('should like a post', async () => {
      // First create a post
      const postData = {
        content: 'Post for liking',
        visibility: 'public'
      };

      const createResponse = await axios.post(`${baseUrl}/posts`, postData, {
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json'
        }
      });
      const postId = createResponse.data.id;

      // Like the post
      const likeData = {
        reactionType: 'like'
      };

      const response = await axios.post(`${baseUrl}/posts/${postId}/likes`, likeData, {
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json'
        }
      });
      
      expect(response.status).toBe(201);
      expect(response.data).toHaveProperty('id');
      expect(response.data.targetId).toBe(postId);
      expect(response.data.targetType).toBe('post');
      expect(response.data.reactionType).toBe(likeData.reactionType);
    });

    it('should unlike a post', async () => {
      // First create a post
      const postData = {
        content: 'Post for unliking',
        visibility: 'public'
      };

      const createResponse = await axios.post(`${baseUrl}/posts`, postData, {
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json'
        }
      });
      const postId = createResponse.data.id;

      // Like the post first
      const likeData = {
        reactionType: 'like'
      };

      await axios.post(`${baseUrl}/posts/${postId}/likes`, likeData, {
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json'
        }
      });

      // Unlike the post
      const response = await axios.delete(`${baseUrl}/posts/${postId}/likes`, {
        headers: {
          'Authorization': `Bearer ${apiKey}`
        }
      });
      
      expect(response.status).toBe(204);
    });
  });

  describe('Feed Retrieval', () => {
    it('should retrieve user feed', async () => {
      const response = await axios.get(`${baseUrl}/feeds/me`, {
        headers: {
          'Authorization': `Bearer ${apiKey}`
        }
      });
      
      expect(response.status).toBe(200);
      expect(response.data).toHaveProperty('data');
      expect(response.data).toHaveProperty('pagination');
      expect(Array.isArray(response.data.data)).toBe(true);
    });
  });
});