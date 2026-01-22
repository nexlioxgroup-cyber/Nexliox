import { RBACService, Role, Permission } from '../../src/infrastructure/security/RBACService';
import { AnonymizationService } from '../../src/infrastructure/security/AnonymizationService';

describe('Security Components', () => {
  describe('RBAC Service', () => {
    let rbacService: RBACService;

    beforeEach(() => {
      rbacService = new RBACService();
    });

    describe('hasPermission', () => {
      it('should correctly check if a user role has a specific permission', async () => {
        // User role should have basic recommendation permissions
        expect(await rbacService.hasPermission(Role.USER, Permission.READ_RECOMMENDATIONS)).toBe(true);
        expect(await rbacService.hasPermission(Role.USER, Permission.GENERATE_RECOMMENDATIONS)).toBe(true);
        expect(await rbacService.hasPermission(Role.USER, Permission.RECORD_FEEDBACK)).toBe(true);
        
        // User role should NOT have admin permissions
        expect(await rbacService.hasPermission(Role.USER, Permission.MANAGE_MODELS)).toBe(false);
        expect(await rbacService.hasPermission(Role.USER, Permission.MANAGE_SYSTEM)).toBe(false);
      });

      it('should correctly check if an admin role has all permissions', async () => {
        // Admin role should have all permissions
        expect(await rbacService.hasPermission(Role.ADMIN, Permission.READ_RECOMMENDATIONS)).toBe(true);
        expect(await rbacService.hasPermission(Role.ADMIN, Permission.GENERATE_RECOMMENDATIONS)).toBe(true);
        expect(await rbacService.hasPermission(Role.ADMIN, Permission.RECORD_FEEDBACK)).toBe(true);
        expect(await rbacService.hasPermission(Role.ADMIN, Permission.MANAGE_MODELS)).toBe(true);
        expect(await rbacService.hasPermission(Role.ADMIN, Permission.MANAGE_SYSTEM)).toBe(true);
        expect(await rbacService.hasPermission(Role.ADMIN, Permission.TUNE_MODELS)).toBe(true);
        expect(await rbacService.hasPermission(Role.ADMIN, Permission.VIEW_ANALYTICS)).toBe(true);
        expect(await rbacService.hasPermission(Role.ADMIN, Permission.VIEW_MODEL_PERFORMANCE)).toBe(true);
      });

      it('should correctly check if a model tuner role has appropriate permissions', async () => {
        // Model tuner role should have recommendation and model tuning permissions
        expect(await rbacService.hasPermission(Role.MODEL_TUNER, Permission.READ_RECOMMENDATIONS)).toBe(true);
        expect(await rbacService.hasPermission(Role.MODEL_TUNER, Permission.GENERATE_RECOMMENDATIONS)).toBe(true);
        expect(await rbacService.hasPermission(Role.MODEL_TUNER, Permission.RECORD_FEEDBACK)).toBe(true);
        expect(await rbacService.hasPermission(Role.MODEL_TUNER, Permission.TUNE_MODELS)).toBe(true);
        expect(await rbacService.hasPermission(Role.MODEL_TUNER, Permission.VIEW_MODEL_PERFORMANCE)).toBe(true);
        
        // Model tuner role should NOT have admin permissions
        expect(await rbacService.hasPermission(Role.MODEL_TUNER, Permission.MANAGE_MODELS)).toBe(false);
        expect(await rbacService.hasPermission(Role.MODEL_TUNER, Permission.MANAGE_SYSTEM)).toBe(false);
      });

      it('should return false for non-existent roles', async () => {
        expect(await rbacService.hasPermission('nonexistent' as Role, Permission.READ_RECOMMENDATIONS)).toBe(false);
      });
    });

    describe('hasAnyPermission', () => {
      it('should return true if user has any of the specified permissions', async () => {
        const permissions = [
          Permission.MANAGE_SYSTEM,
          Permission.READ_RECOMMENDATIONS,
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
          Permission.READ_RECOMMENDATIONS,
          Permission.GENERATE_RECOMMENDATIONS,
          Permission.RECORD_FEEDBACK
        ];
        
        expect(await rbacService.hasAllPermissions(Role.USER, permissions)).toBe(true);
      });

      it('should return false if user is missing any of the specified permissions', async () => {
        const permissions = [
          Permission.READ_RECOMMENDATIONS,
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
          recommendationId: 'rec456',
          score: 0.85
        };
        
        const anonymizedData = anonymizationService.anonymizeUserData(data);
        
        expect(anonymizedData.userId).not.toBe('user123');
        expect(anonymizedData.recommendationId).toBe('rec456');
        expect(anonymizedData.score).toBe(0.85);
      });

      it('should anonymize user preferences', () => {
        const data = {
          userId: 'user123',
          userPreferences: [
            { category: 'technology', preferenceValue: 'AI,ML', weight: 1.0 },
            { category: 'sports', preferenceValue: 'football', weight: 0.8 }
          ]
        };
        
        const anonymizedData = anonymizationService.anonymizeUserData(data);
        
        expect(anonymizedData.userId).not.toBe('user123');
        expect(anonymizedData.userPreferences).toHaveLength(2);
        // Categories should be preserved, but preference values should be hashed
        expect(anonymizedData.userPreferences[0].category).toBe('technology');
        expect(anonymizedData.userPreferences[0].preferenceValue).not.toBe('AI,ML');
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
          recommendationId: 'rec456'
        };
        
        const anonymizedData = anonymizationService.anonymizeUserData(data);
        
        expect(anonymizedData.userId).not.toBe('user123');
        expect(anonymizedData.email).toBeUndefined();
        expect(anonymizedData.phoneNumber).toBeUndefined();
        expect(anonymizedData.address).toBeUndefined();
        expect(anonymizedData.personalInfo).toBeUndefined();
        expect(anonymizedData.recommendationId).toBe('rec456');
      });
    });

    describe('aggregateUserData', () => {
      it('should aggregate user data correctly', () => {
        const userDataList = [
          {
            userId: 'user1',
            userPreferences: [
              { category: 'technology', preferenceValue: 'AI', weight: 1.0 },
              { category: 'sports', preferenceValue: 'football', weight: 0.8 }
            ],
            engagementScore: 0.85,
            recommendations: [
              { category: 'technology' },
              { category: 'sports' }
            ]
          },
          {
            userId: 'user2',
            userPreferences: [
              { category: 'technology', preferenceValue: 'ML', weight: 0.9 },
              { category: 'entertainment', preferenceValue: 'movies', weight: 0.7 }
            ],
            engagementScore: 0.75,
            recommendations: [
              { category: 'technology' },
              { category: 'entertainment' }
            ]
          }
        ];
        
        const aggregatedData = anonymizationService.aggregateUserData(userDataList);
        
        expect(aggregatedData.totalUsers).toBe(2);
        expect(aggregatedData.categoryPreferences.technology).toBe(2);
        expect(aggregatedData.categoryPreferences.sports).toBe(1);
        expect(aggregatedData.categoryPreferences.entertainment).toBe(1);
        expect(aggregatedData.averageEngagementScore).toBe(0.8);
        expect(aggregatedData.recommendationCounts.technology).toBe(2);
        expect(aggregatedData.recommendationCounts.sports).toBe(1);
        expect(aggregatedData.recommendationCounts.entertainment).toBe(1);
      });
    });
  });
});