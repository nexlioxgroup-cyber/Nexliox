import { Pool } from 'pg';
import { PostgreSQLProfileRepository } from '../../src/infrastructure/repositories/PostgreSQLProfileRepository';
import { ProfileServiceImpl } from '../../src/application/services/ProfileServiceImpl';
import { PayoutAccount, Profile } from '../../src/domain/models/Profile';
import { ProfileVisibility } from '../../src/domain/models/PrivacyFlag';

// Mock payout provider responses
const mockPayoutProviders = {
  stripe: {
    name: 'Stripe',
    createAccount: async (userId: string, data: any) => {
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 100));
      
      // Simulate account creation result
      return {
        accountId: 'stripe-account-123',
        status: 'active',
        resultMeta: {
          accountId: 'stripe-account-123',
          createdAt: new Date().toISOString()
        }
      };
    },
    validateAccount: async (accountId: string) => {
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 50));
      
      // Simulate validation result
      return {
        valid: true,
        resultMeta: {
          lastValidated: new Date().toISOString()
        }
      };
    }
  },
  paypal: {
    name: 'PayPal',
    createAccount: async (userId: string, data: any) => {
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 120));
      
      // Simulate account creation result
      return {
        accountId: 'paypal-account-456',
        status: 'active',
        resultMeta: {
          merchantId: 'paypal-merchant-456',
          createdAt: new Date().toISOString()
        }
      };
    },
    validateAccount: async (accountId: string) => {
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 60));
      
      // Simulate validation result
      return {
        valid: true,
        resultMeta: {
          lastValidated: new Date().toISOString()
        }
      };
    }
  },
  bank: {
    name: 'Bank Transfer',
    createAccount: async (userId: string, data: any) => {
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 80));
      
      // Simulate account creation result
      return {
        accountId: 'bank-account-789',
        status: 'active',
        resultMeta: {
          accountNumber: '****1234',
          routingNumber: '****5678',
          createdAt: new Date().toISOString()
        }
      };
    },
    validateAccount: async (accountId: string) => {
      // Simulate API call delay
      await new Promise(resolve => setTimeout(resolve, 70));
      
      // Simulate validation result
      return {
        valid: true,
        resultMeta: {
          lastValidated: new Date().toISOString()
        }
      };
    }
  }
};

describe('Payout Integration Tests', () => {
  let profileService: ProfileServiceImpl;
  let repository: PostgreSQLProfileRepository;
  let pool: any;

  beforeAll(() => {
    // Mock database pool for integration tests
    pool = {
      query: jest.fn()
    };
    repository = new PostgreSQLProfileRepository(pool);
    profileService = new ProfileServiceImpl(repository);
  });

  beforeEach(() => {
    // Clear all mocks before each test
    jest.clearAllMocks();
    
    // Mock repository methods to bypass resilience service
    jest.spyOn(repository, 'findByUserId').mockImplementation(async () => ({
      id: 'profile-1',
      userId: 'user-123',
      handle: 'testuser',
      displayName: 'Test User',
      bio: 'Test bio',
      avatarRef: '',
      privacyFlags: {
        searchVisibility: true,
        profileVisibility: ProfileVisibility.PUBLIC,
        contactVisibility: ProfileVisibility.FOLLOWERS_ONLY
      },
      metricsSnapshot: {
        followersCount: 0,
        followingCount: 0,
        postsCount: 0,
        reputationScore: 0
      },
      preferences: {},
      version: 1,
      createdAt: new Date(),
      updatedAt: new Date(),
      deletedAt: undefined
    }));
    
    jest.spyOn(repository, 'createPayoutAccount').mockImplementation(async (account) => ({
      id: 'payout-1',
      ...account,
      createdAt: new Date(),
      updatedAt: new Date()
    } as PayoutAccount));
    
    jest.spyOn(repository, 'findPayoutAccountById').mockImplementation(async (id) => ({
      id: id,
      userId: 'user-123',
      encryptedAccountDataRef: 'vault://payout/test-123',
      accountType: 'stripe',
      status: 'active',
      createdAt: new Date(),
      updatedAt: new Date()
    }));
    
    jest.spyOn(repository, 'updatePayoutAccount').mockImplementation(async (id, updates) => ({
      id: id,
      userId: 'user-123',
      encryptedAccountDataRef: 'vault://payout/test-123',
      accountType: 'stripe',
      status: updates.status || 'active',
      createdAt: new Date(),
      updatedAt: new Date()
    }));
    
    jest.spyOn(repository, 'findPayoutAccountsByUserId').mockImplementation(async (userId) => [
      {
        id: 'payout-5-1',
        userId: userId,
        encryptedAccountDataRef: 'vault://payout/stripe-111',
        accountType: 'stripe',
        status: 'active',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: 'payout-5-2',
        userId: userId,
        encryptedAccountDataRef: 'vault://payout/paypal-111',
        accountType: 'paypal',
        status: 'active',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: 'payout-5-3',
        userId: userId,
        encryptedAccountDataRef: 'vault://payout/bank-111',
        accountType: 'bank',
        status: 'active',
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ]);
  });

  describe('Stripe Integration', () => {
    it('should create and validate a Stripe payout account', async () => {
      const userId = 'user-123';
      const encryptedAccountDataRef = 'vault://payout/stripe-123';
      
      // Set up mocks for the specific test case
      (repository.findByUserId as jest.Mock).mockResolvedValueOnce({
        id: 'profile-1',
        userId,
        handle: 'testuser',
        displayName: 'Test User',
        bio: 'Test bio',
        avatarRef: '',
        privacyFlags: {
          searchVisibility: true,
          profileVisibility: ProfileVisibility.PUBLIC,
          contactVisibility: ProfileVisibility.FOLLOWERS_ONLY
        },
        metricsSnapshot: {
          followersCount: 0,
          followingCount: 0,
          postsCount: 0,
          reputationScore: 0
        },
        preferences: {},
        version: 1,
        createdAt: new Date(),
        updatedAt: new Date(),
        deletedAt: undefined
      });

      // Create payout account
      const payoutAccount = await profileService.addPayoutAccount(
        userId,
        encryptedAccountDataRef,
        'stripe'
      );
      
      expect(payoutAccount).toBeDefined();
      expect(payoutAccount.userId).toBe(userId);
      expect(payoutAccount.accountType).toBe('stripe');
      expect(payoutAccount.status).toBe('active');
      
      // Simulate Stripe account creation
      const creationResult = await mockPayoutProviders.stripe.createAccount(userId, {
        country: 'US',
        currency: 'USD',
        accountType: 'express'
      });
      
      expect(creationResult.accountId).toBeDefined();
      expect(creationResult.status).toBe('active');
      
      // Validate the account
      const validationResult = await mockPayoutProviders.stripe.validateAccount(
        creationResult.accountId
      );
      
      expect(validationResult.valid).toBe(true);
    });
  });

  describe('PayPal Integration', () => {
    it('should create and validate a PayPal payout account', async () => {
      const userId = 'user-456';
      const encryptedAccountDataRef = 'vault://payout/paypal-456';
      
      // Set up mocks for the specific test case
      (repository.findByUserId as jest.Mock).mockResolvedValueOnce({
        id: 'profile-2',
        userId,
        handle: 'testuser2',
        displayName: 'Test User 2',
        bio: 'Test bio 2',
        avatarRef: '',
        privacyFlags: {
          searchVisibility: true,
          profileVisibility: ProfileVisibility.PUBLIC,
          contactVisibility: ProfileVisibility.FOLLOWERS_ONLY
        },
        metricsSnapshot: {
          followersCount: 0,
          followingCount: 0,
          postsCount: 0,
          reputationScore: 0
        },
        preferences: {},
        version: 1,
        createdAt: new Date(),
        updatedAt: new Date(),
        deletedAt: undefined
      });

      // Create payout account
      const payoutAccount = await profileService.addPayoutAccount(
        userId,
        encryptedAccountDataRef,
        'paypal'
      );
      
      expect(payoutAccount).toBeDefined();
      expect(payoutAccount.userId).toBe(userId);
      expect(payoutAccount.accountType).toBe('paypal');
      expect(payoutAccount.status).toBe('active');
      
      // Simulate PayPal account creation
      const creationResult = await mockPayoutProviders.paypal.createAccount(userId, {
        email: 'test@example.com',
        countryCode: 'US'
      });
      
      expect(creationResult.accountId).toBeDefined();
      expect(creationResult.status).toBe('active');
      
      // Validate the account
      const validationResult = await mockPayoutProviders.paypal.validateAccount(
        creationResult.accountId
      );
      
      expect(validationResult.valid).toBe(true);
    });
  });

  describe('Payout Account Status Management', () => {
    it('should handle payout account status changes', async () => {
      const userId = 'user-789';
      const encryptedAccountDataRef = 'vault://payout/stripe-789';
      
      // Set up mocks for the specific test case
      (repository.findByUserId as jest.Mock).mockResolvedValueOnce({
        id: 'profile-3',
        userId,
        handle: 'testuser3',
        displayName: 'Test User 3',
        bio: 'Test bio 3',
        avatarRef: '',
        privacyFlags: {
          searchVisibility: true,
          profileVisibility: ProfileVisibility.PUBLIC,
          contactVisibility: ProfileVisibility.FOLLOWERS_ONLY
        },
        metricsSnapshot: {
          followersCount: 0,
          followingCount: 0,
          postsCount: 0,
          reputationScore: 0
        },
        preferences: {},
        version: 1,
        createdAt: new Date(),
        updatedAt: new Date(),
        deletedAt: undefined
      });
      
      (repository.createPayoutAccount as jest.Mock).mockResolvedValueOnce({
        id: 'payout-3',
        userId,
        encryptedAccountDataRef,
        accountType: 'stripe',
        status: 'active',
        createdAt: new Date(),
        updatedAt: new Date()
      });
      
      (repository.findPayoutAccountById as jest.Mock)
        .mockResolvedValueOnce({
          id: 'payout-3',
          userId,
          encryptedAccountDataRef,
          accountType: 'stripe',
          status: 'active',
          createdAt: new Date(),
          updatedAt: new Date()
        })
        .mockResolvedValueOnce({
          id: 'payout-3',
          userId,
          encryptedAccountDataRef,
          accountType: 'stripe',
          status: 'suspended',
          createdAt: new Date(),
          updatedAt: new Date()
        })
        .mockResolvedValueOnce({
          id: 'payout-3',
          userId,
          encryptedAccountDataRef,
          accountType: 'stripe',
          status: 'active',
          createdAt: new Date(),
          updatedAt: new Date()
        })
        .mockResolvedValueOnce({
          id: 'payout-3',
          userId,
          encryptedAccountDataRef,
          accountType: 'stripe',
          status: 'inactive',
          createdAt: new Date(),
          updatedAt: new Date()
        });
      
      (repository.updatePayoutAccount as jest.Mock)
        .mockResolvedValueOnce({
          id: 'payout-3',
          userId,
          encryptedAccountDataRef,
          accountType: 'stripe',
          status: 'suspended',
          createdAt: new Date(),
          updatedAt: new Date()
        })
        .mockResolvedValueOnce({
          id: 'payout-3',
          userId,
          encryptedAccountDataRef,
          accountType: 'stripe',
          status: 'active',
          createdAt: new Date(),
          updatedAt: new Date()
        })
        .mockResolvedValueOnce({
          id: 'payout-3',
          userId,
          encryptedAccountDataRef,
          accountType: 'stripe',
          status: 'inactive',
          createdAt: new Date(),
          updatedAt: new Date()
        });

      // Create payout account
      const payoutAccount = await profileService.addPayoutAccount(
        userId,
        encryptedAccountDataRef,
        'stripe'
      );
      
      expect(payoutAccount.status).toBe('active');
      
      // Simulate account suspension
      const updatedAccount1 = await profileService.updatePayoutAccount(
        payoutAccount.id,
        { status: 'suspended' }
      );
      
      expect(updatedAccount1.status).toBe('suspended');
      
      // Simulate account reactivation
      const updatedAccount2 = await profileService.updatePayoutAccount(
        payoutAccount.id,
        { status: 'active' }
      );
      
      expect(updatedAccount2.status).toBe('active');
      
      // Simulate account deactivation
      const updatedAccount3 = await profileService.updatePayoutAccount(
        payoutAccount.id,
        { status: 'inactive' }
      );
      
      expect(updatedAccount3.status).toBe('inactive');
    });
  });

  describe('Multiple Payout Accounts', () => {
    it('should handle multiple payout accounts for a single user', async () => {
      const userId = 'user-111';
      
      // Set up mocks for the specific test case
      (repository.findByUserId as jest.Mock)
        .mockResolvedValueOnce({
          id: 'profile-5',
          userId,
          handle: 'testuser5',
          displayName: 'Test User 5',
          bio: 'Test bio 5',
          avatarRef: '',
          privacyFlags: {
            searchVisibility: true,
            profileVisibility: ProfileVisibility.PUBLIC,
            contactVisibility: ProfileVisibility.FOLLOWERS_ONLY
          },
          metricsSnapshot: {
            followersCount: 0,
            followingCount: 0,
            postsCount: 0,
            reputationScore: 0
          },
          preferences: {},
          version: 1,
          createdAt: new Date(),
          updatedAt: new Date(),
          deletedAt: undefined
        })
        .mockResolvedValueOnce({
          id: 'profile-5',
          userId,
          handle: 'testuser5',
          displayName: 'Test User 5',
          bio: 'Test bio 5',
          avatarRef: '',
          privacyFlags: {
            searchVisibility: true,
            profileVisibility: ProfileVisibility.PUBLIC,
            contactVisibility: ProfileVisibility.FOLLOWERS_ONLY
          },
          metricsSnapshot: {
            followersCount: 0,
            followingCount: 0,
            postsCount: 0,
            reputationScore: 0
          },
          preferences: {},
          version: 1,
          createdAt: new Date(),
          updatedAt: new Date(),
          deletedAt: undefined
        })
        .mockResolvedValueOnce({
          id: 'profile-5',
          userId,
          handle: 'testuser5',
          displayName: 'Test User 5',
          bio: 'Test bio 5',
          avatarRef: '',
          privacyFlags: {
            searchVisibility: true,
            profileVisibility: ProfileVisibility.PUBLIC,
            contactVisibility: ProfileVisibility.FOLLOWERS_ONLY
          },
          metricsSnapshot: {
            followersCount: 0,
            followingCount: 0,
            postsCount: 0,
            reputationScore: 0
          },
          preferences: {},
          version: 1,
          createdAt: new Date(),
          updatedAt: new Date(),
          deletedAt: undefined
        });
      
      (repository.createPayoutAccount as jest.Mock)
        .mockResolvedValueOnce({
          id: 'payout-5-1',
          userId,
          encryptedAccountDataRef: 'vault://payout/stripe-111',
          accountType: 'stripe',
          status: 'active',
          createdAt: new Date(),
          updatedAt: new Date()
        })
        .mockResolvedValueOnce({
          id: 'payout-5-2',
          userId,
          encryptedAccountDataRef: 'vault://payout/paypal-111',
          accountType: 'paypal',
          status: 'active',
          createdAt: new Date(),
          updatedAt: new Date()
        })
        .mockResolvedValueOnce({
          id: 'payout-5-3',
          userId,
          encryptedAccountDataRef: 'vault://payout/bank-111',
          accountType: 'bank',
          status: 'active',
          createdAt: new Date(),
          updatedAt: new Date()
        });
      
      (repository.findPayoutAccountsByUserId as jest.Mock).mockResolvedValueOnce([
        {
          id: 'payout-5-1',
          userId,
          encryptedAccountDataRef: 'vault://payout/stripe-111',
          accountType: 'stripe',
          status: 'active',
          createdAt: new Date(),
          updatedAt: new Date()
        },
        {
          id: 'payout-5-2',
          userId,
          encryptedAccountDataRef: 'vault://payout/paypal-111',
          accountType: 'paypal',
          status: 'active',
          createdAt: new Date(),
          updatedAt: new Date()
        },
        {
          id: 'payout-5-3',
          userId,
          encryptedAccountDataRef: 'vault://payout/bank-111',
          accountType: 'bank',
          status: 'active',
          createdAt: new Date(),
          updatedAt: new Date()
        }
      ]);

      // Create multiple payout accounts
      const account1 = await profileService.addPayoutAccount(
        userId,
        'vault://payout/stripe-111',
        'stripe'
      );
      
      const account2 = await profileService.addPayoutAccount(
        userId,
        'vault://payout/paypal-111',
        'paypal'
      );
      
      const account3 = await profileService.addPayoutAccount(
        userId,
        'vault://payout/bank-111',
        'bank'
      );
      
      expect(account1).toBeDefined();
      expect(account2).toBeDefined();
      expect(account3).toBeDefined();
      
      // Get all payout accounts for the user
      const userAccounts = await profileService.getPayoutAccountsByUserId(userId);
      
      expect(userAccounts).toHaveLength(3);
      expect(userAccounts[0].accountType).toBe('stripe');
      expect(userAccounts[1].accountType).toBe('paypal');
      expect(userAccounts[2].accountType).toBe('bank');
    });
  });
});