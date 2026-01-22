import { RBACService, Role, StoryStatusPermission as Permission } from '@nexliox/platform/infrastructure/audit/RBACService';
import { AnonymizationService } from '@nexliox/platform/infrastructure/audit/AnonymizationService';

describe('Security Components', () => {
  describe('RBAC Service', () => {
    let rbacService: RBACService;

    beforeEach(() => {
      rbacService = new RBACService();
    });

    describe('hasPermission', () => {
      it('should correctly check if a user role has a specific permission', async () => {
        // User role should have basic story permissions
        expect(await rbacService.hasPermission(Role.USER, Permission.READ_STORIES)).toBe(true);
        expect(await rbacService.hasPermission(Role.USER, Permission.CREATE_STORIES)).toBe(true);
        expect(await rbacService.hasPermission(Role.USER, Permission.INTERACT_WITH_STORIES)).toBe(true);
        expect(await rbacService.hasPermission(Role.USER, Permission.CREATE_DRAFTS)).toBe(true);
        expect(await rbacService.hasPermission(Role.USER, Permission.MANAGE_OWN_STORIES)).toBe(true);
        
        // User role should NOT have admin permissions
        expect(await rbacService.hasPermission(Role.USER, Permission.MANAGE_ALL_STORIES)).toBe(false);
        expect(await rbacService.hasPermission(Role.USER, Permission.MANAGE_SYSTEM)).toBe(false);
      });

      it('should correctly check if an admin role has all permissions', async () => {
        // Admin role should have all permissions
        expect(await rbacService.hasPermission(Role.ADMIN, Permission.READ_STORIES)).toBe(true);
        expect(await rbacService.hasPermission(Role.ADMIN, Permission.CREATE_STORIES)).toBe(true);
        expect(await rbacService.hasPermission(Role.ADMIN, Permission.INTERACT_WITH_STORIES)).toBe(true);
        expect(await rbacService.hasPermission(Role.ADMIN, Permission.CREATE_DRAFTS)).toBe(true);
        expect(await rbacService.hasPermission(Role.ADMIN, Permission.MANAGE_OWN_STORIES)).toBe(true);
        expect(await rbacService.hasPermission(Role.ADMIN, Permission.MANAGE_ALL_STORIES)).toBe(true);
        expect(await rbacService.hasPermission(Role.ADMIN, Permission.MANAGE_SYSTEM)).toBe(true);
        expect(await rbacService.hasPermission(Role.ADMIN, Permission.VIEW_ANALYTICS)).toBe(true);
      });

      it('should correctly check if a creator role has appropriate permissions', async () => {
        // Creator role should have story creation and management permissions
        expect(await rbacService.hasPermission(Role.CREATOR, Permission.READ_STORIES)).toBe(true);
        expect(await rbacService.hasPermission(Role.CREATOR, Permission.CREATE_STORIES)).toBe(true);
        expect(await rbacService.hasPermission(Role.CREATOR, Permission.INTERACT_WITH_STORIES)).toBe(true);
        expect(await rbacService.hasPermission(Role.CREATOR, Permission.CREATE_DRAFTS)).toBe(true);
        expect(await rbacService.hasPermission(Role.CREATOR, Permission.MANAGE_OWN_STORIES)).toBe(true);
        expect(await rbacService.hasPermission(Role.CREATOR, Permission.VIEW_ANALYTICS)).toBe(true);
        
        // Creator role should NOT have admin permissions
        expect(await rbacService.hasPermission(Role.CREATOR, Permission.MANAGE_ALL_STORIES)).toBe(false);
        expect(await rbacService.hasPermission(Role.CREATOR, Permission.MANAGE_SYSTEM)).toBe(false);
      });

      it('should return false for non-existent roles', async () => {
        expect(await rbacService.hasPermission('nonexistent' as Role, Permission.READ_STORIES)).toBe(false);
      });
    });

    describe('hasAnyPermission', () => {
      it('should return true if user has any of the specified permissions', async () => {
        const permissions = [
          Permission.MANAGE_SYSTEM,
          Permission.READ_STORIES,
          Permission.VIEW_ANALYTICS
        ];
        
        expect(await rbacService.hasAnyPermission(Role.USER, permissions)).toBe(true);
      });

      it('should return false if user has none of the specified permissions', async () => {
        const permissions = [
          Permission.MANAGE_SYSTEM,
          Permission.VIEW_ANALYTICS
        ];
        
        expect(await rbacService.hasAnyPermission(Role.USER, permissions)).toBe(false);
      });
    });

    describe('hasAllPermissions', () => {
      it('should return true if user has all of the specified permissions', async () => {
        const permissions = [
          Permission.READ_STORIES,
          Permission.CREATE_STORIES,
          Permission.INTERACT_WITH_STORIES
        ];
        
        expect(await rbacService.hasAllPermissions(Role.USER, permissions)).toBe(true);
      });

      it('should return false if user is missing any of the specified permissions', async () => {
        const permissions = [
          Permission.READ_STORIES,
          Permission.MANAGE_SYSTEM,
          Permission.VIEW_ANALYTICS
        ];
        
        expect(await rbacService.hasAllPermissions(Role.USER, permissions)).toBe(false);
      });
    });
  });

  describe('Anonymization Service', () => {
    let anonymizationService: AnonymizationService;

    beforeEach(() => {
      anonymizationService = new AnonymizationService();
    });

    describe('anonymizeUserData', () => {
      it('should anonymize user ID in the data', () => {
        const data = {
          userId: 'user123',
          storyId: 'story456',
          viewCount: 10
        };
        
        const anonymizedData = anonymizationService.anonymizeUserData(data);
        
        expect(anonymizedData.userId).not.toBe('user123');
        expect(anonymizedData.storyId).toBe('story456');
        expect(anonymizedData.viewCount).toBe(10);
      });

      it('should anonymize user preferences', () => {
        const data = {
          userId: 'user123',
          userPreferences: [
            { category: 'entertainment', preferenceValue: 'movies', weight: 1.0 },
            { category: 'sports', preferenceValue: 'football', weight: 0.8 }
          ]
        };
        
        const anonymizedData = anonymizationService.anonymizeUserData(data);
        
        expect(anonymizedData.userId).not.toBe('user123');
        expect(anonymizedData.userPreferences).toHaveLength(2);
        // Categories should be preserved, but preference values should be hashed
        expect(anonymizedData.userPreferences[0].category).toBe('entertainment');
        expect(anonymizedData.userPreferences[0].preferenceValue).not.toBe('movies');
        expect(anonymizedData.userPreferences[1].category).toBe('sports');
        expect(anonymizedData.userPreferences[1].preferenceValue).not.toBe('football');
      });

      it('should remove sensitive fields', () => {
        const data = {
          userId: 'user123',
          email: 'user@example.com',
          phoneNumber: '+1234567890',
          address: '123 Main St',
          personalInfo: { ssn: '123-45-6789' },
          storyId: 'story456'
        };
        
        const anonymizedData = anonymizationService.anonymizeUserData(data);
        
        expect(anonymizedData.userId).not.toBe('user123');
        expect(anonymizedData.email).toBeUndefined();
        expect(anonymizedData.phoneNumber).toBeUndefined();
        expect(anonymizedData.address).toBeUndefined();
        expect(anonymizedData.personalInfo).toBeUndefined();
        expect(anonymizedData.storyId).toBe('story456');
      });
    });

    describe('aggregateUserData', () => {
      it('should aggregate user data correctly', () => {
        const userDataList = [
          {
            userId: 'user1',
            userPreferences: [
              { category: 'entertainment', preferenceValue: 'movies', weight: 1.0 },
              { category: 'sports', preferenceValue: 'football', weight: 0.8 }
            ],
            engagementScore: 0.85,
            stories: [
              { category: 'entertainment' },
              { category: 'sports' }
            ]
          },
          {
            userId: 'user2',
            userPreferences: [
              { category: 'technology', preferenceValue: 'AI', weight: 0.9 },
              { category: 'entertainment', preferenceValue: 'tv', weight: 0.7 }
            ],
            engagementScore: 0.75,
            stories: [
              { category: 'technology' },
              { category: 'entertainment' }
            ]
          }
        ];
        
        const aggregatedData = anonymizationService.aggregateUserData(userDataList);
        
        expect(aggregatedData.totalUsers).toBe(2);
        expect(aggregatedData.categoryPreferences.entertainment).toBe(2);
        expect(aggregatedData.categoryPreferences.sports).toBe(1);
        expect(aggregatedData.categoryPreferences.technology).toBe(1);
        expect(aggregatedData.averageEngagementScore).toBe(0.8);
        expect(aggregatedData.storyCounts.entertainment).toBe(2);
        expect(aggregatedData.storyCounts.sports).toBe(1);
        expect(aggregatedData.storyCounts.technology).toBe(1);
      });
    });
  });
});