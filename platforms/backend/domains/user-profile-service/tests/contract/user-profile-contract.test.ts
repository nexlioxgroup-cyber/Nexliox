import { describe, it, expect, beforeAll, afterAll } from '@jest/globals';
import axios from 'axios';

// Define response interfaces
interface ProfileResponse {
  id: string;
  userId: string;
  displayName: string;
  handle: string;
  bio?: string;
  avatarRef?: string;
  privacyFlags: {
    searchVisibility: boolean;
    profileVisibility: string;
    contactVisibility: string;
  };
}

interface KYCResponse {
  id: string;
  userId: string;
  providerId: string;
  status: string;
}

interface PayoutAccountResponse {
  id: string;
  userId: string;
  encryptedAccountDataRef: string;
  accountType: string;
  status: string;
}

/**
 * Contract Tests for User Profile Service
 * These tests validate the API contracts with external consumers
 */

describe('User Profile Service Contract Tests', () => {
  let baseUrl: string;
  let apiKey: string;

  beforeAll(() => {
    baseUrl = process.env.USER_PROFILE_SERVICE_URL || 'http://localhost:3001';
    apiKey = process.env.USER_PROFILE_SERVICE_API_KEY || 'test-api-key';
  });

  afterAll(() => {
    // Cleanup resources
  });

  describe('Profile Creation and Retrieval', () => {
    it('should create and retrieve a user profile', async () => {
      const userId = 'user-123';
      const profileData = {
        userId: userId,
        displayName: 'John Doe',
        handle: 'johndoe',
        bio: 'Software engineer and creator',
        avatarRef: 's3://bucket/avatar.jpg',
        privacyFlags: {
          searchVisibility: true,
          profileVisibility: 'public',
          contactVisibility: 'followers_only'
        }
      };

      // Create profile
      const createResponse = await axios.post(`${baseUrl}/profiles`, profileData, {
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json'
        }
      });

      expect(createResponse.status).toBe(201);
      expect(createResponse.data).toHaveProperty('id');
      expect((createResponse.data as ProfileResponse).userId).toBe(profileData.userId);
      expect((createResponse.data as ProfileResponse).displayName).toBe(profileData.displayName);
      expect((createResponse.data as ProfileResponse).handle).toBe(profileData.handle);

      // Retrieve profile
      const getResponse = await axios.get(`${baseUrl}/profiles/${(createResponse.data as ProfileResponse).id}`, {
        headers: {
          'Authorization': `Bearer ${apiKey}`
        }
      });

      expect(getResponse.status).toBe(200);
      expect((getResponse.data as ProfileResponse).id).toBe((createResponse.data as ProfileResponse).id);
      expect((getResponse.data as ProfileResponse).userId).toBe(profileData.userId);
      expect((getResponse.data as ProfileResponse).displayName).toBe(profileData.displayName);
      expect((getResponse.data as ProfileResponse).handle).toBe(profileData.handle);
    });

    it('should retrieve a profile by handle', async () => {
      const userId = 'user-456';
      const profileData = {
        userId: userId,
        displayName: 'Jane Smith',
        handle: 'janesmith',
        bio: 'Designer and artist'
      };

      // Create profile
      await axios.post(`${baseUrl}/profiles`, profileData, {
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json'
        }
      });

      // Retrieve profile by handle
      const response = await axios.get(`${baseUrl}/profiles/resolve?handle=${profileData.handle}`, {
        headers: {
          'Authorization': `Bearer ${apiKey}`
        }
      });

      expect(response.status).toBe(200);
      expect((response.data as ProfileResponse).userId).toBe(userId);
      expect((response.data as ProfileResponse).displayName).toBe(profileData.displayName);
      expect((response.data as ProfileResponse).handle).toBe(profileData.handle);
    });
  });

  describe('Profile Updates', () => {
    it('should update a user profile', async () => {
      const userId = 'user-789';
      const initialProfileData = {
        userId: userId,
        displayName: 'Initial Name',
        handle: 'initialhandle',
        bio: 'Initial bio'
      };

      // Create profile
      const createResponse = await axios.post(`${baseUrl}/profiles`, initialProfileData, {
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json'
        }
      });

      const profileId = (createResponse.data as ProfileResponse).id;

      // Update profile
      const updatedProfileData = {
        displayName: 'Updated Name',
        bio: 'Updated bio',
        privacyFlags: {
          searchVisibility: false,
          profileVisibility: 'private'
        }
      };

      const updateResponse = await axios.patch(`${baseUrl}/profiles/${profileId}`, updatedProfileData, {
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json'
        }
      });

      expect(updateResponse.status).toBe(200);
      expect((updateResponse.data as ProfileResponse).id).toBe(profileId);
      expect((updateResponse.data as ProfileResponse).displayName).toBe(updatedProfileData.displayName);
      expect((updateResponse.data as ProfileResponse).bio).toBe(updatedProfileData.bio);
      expect((updateResponse.data as ProfileResponse).privacyFlags.searchVisibility).toBe(false);
      expect((updateResponse.data as ProfileResponse).privacyFlags.profileVisibility).toBe('private');
    });
  });

  describe('KYC Management', () => {
    it('should submit a KYC request', async () => {
      const userId = 'user-kyc-123';
      const profileData = {
        userId: userId,
        displayName: 'KYC User',
        handle: 'kycuser'
      };

      // Create profile
      const createResponse = await axios.post(`${baseUrl}/profiles`, profileData, {
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json'
        }
      });

      const profileId = (createResponse.data as ProfileResponse).id;

      // Submit KYC request
      const kycData = {
        providerId: 'jumio'
      };

      const response = await axios.post(`${baseUrl}/profiles/${profileId}/kyc`, kycData, {
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json'
        }
      });

      expect(response.status).toBe(201);
      expect(response.data).toHaveProperty('id');
      expect((response.data as KYCResponse).userId).toBe(userId);
      expect((response.data as KYCResponse).providerId).toBe(kycData.providerId);
      expect((response.data as KYCResponse).status).toBe('pending');
    });
  });

  describe('Payout Account Management', () => {
    it('should add and retrieve payout accounts', async () => {
      const userId = 'user-payout-123';
      const profileData = {
        userId: userId,
        displayName: 'Payout User',
        handle: 'payoutuser'
      };

      // Create profile
      const createResponse = await axios.post(`${baseUrl}/profiles`, profileData, {
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json'
        }
      });

      const profileId = (createResponse.data as ProfileResponse).id;

      // Add payout account
      const payoutData = {
        encryptedAccountDataRef: 'vault://payout/account123',
        accountType: 'bank'
      };

      const addResponse = await axios.post(`${baseUrl}/profiles/${profileId}/payouts`, payoutData, {
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json'
        }
      });

      expect(addResponse.status).toBe(201);
      expect(addResponse.data).toHaveProperty('id');
      expect((addResponse.data as PayoutAccountResponse).userId).toBe(userId);
      expect((addResponse.data as PayoutAccountResponse).encryptedAccountDataRef).toBe(payoutData.encryptedAccountDataRef);
      expect((addResponse.data as PayoutAccountResponse).accountType).toBe(payoutData.accountType);
      expect((addResponse.data as PayoutAccountResponse).status).toBe('active');

      // Retrieve payout accounts
      const getResponse = await axios.get(`${baseUrl}/profiles/${profileId}/payouts`, {
        headers: {
          'Authorization': `Bearer ${apiKey}`
        }
      });

      expect(getResponse.status).toBe(200);
      expect(Array.isArray(getResponse.data)).toBe(true);
      expect((getResponse.data as any[]).length).toBe(1);
      expect(((getResponse.data as any[])[0] as PayoutAccountResponse).id).toBe((addResponse.data as PayoutAccountResponse).id);
    });
  });

  describe('Audit and Compliance', () => {
    it('should retrieve profile audit log', async () => {
      const userId = 'user-audit-123';
      const profileData = {
        userId: userId,
        displayName: 'Audit User',
        handle: 'audituser'
      };

      // Create profile
      const createResponse = await axios.post(`${baseUrl}/profiles`, profileData, {
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json'
        }
      });

      const profileId = (createResponse.data as ProfileResponse).id;

      // Retrieve audit log
      const response = await axios.get(`${baseUrl}/profiles/${profileId}/audit`, {
        headers: {
          'Authorization': `Bearer ${apiKey}`
        }
      });

      expect(response.status).toBe(200);
      expect(Array.isArray(response.data)).toBe(true);
    });
  });
});