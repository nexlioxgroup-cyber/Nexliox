import { ProfileServiceImpl } from '../../src/application/services/ProfileServiceImpl';
import { Profile, ProfileVersion } from '../../src/domain/models/Profile';
import { ProfileRepository } from '../../src/domain/repositories/ProfileRepository';

// Mock repository implementation for versioning tests
class MockProfileRepository implements ProfileRepository {
  private profiles: Profile[] = [];
  private profileVersions: ProfileVersion[] = [];

  async create(profile: Omit<Profile, 'id' | 'createdAt' | 'updatedAt' | 'deletedAt'>): Promise<Profile> {
    const newProfile: Profile = {
      id: `profile-${this.profiles.length + 1}`,
      userId: profile.userId,
      displayName: profile.displayName,
      handle: profile.handle,
      bio: profile.bio,
      avatarRef: profile.avatarRef || '',
      privacyFlags: profile.privacyFlags,
      metricsSnapshot: profile.metricsSnapshot,
      version: profile.version,
      createdAt: new Date(),
      updatedAt: new Date()
    };
    this.profiles.push(newProfile);
    return newProfile;
  }

  async findById(id: string): Promise<Profile | null> {
    return this.profiles.find(p => p.id === id) || null;
  }

  async findByUserId(userId: string): Promise<Profile | null> {
    return this.profiles.find(p => p.userId === userId) || null;
  }

  async findByHandle(handle: string): Promise<Profile | null> {
    return this.profiles.find(p => p.handle === handle) || null;
  }

  async update(id: string, updates: Partial<Profile>): Promise<Profile> {
    const profile = this.profiles.find(p => p.id === id);
    if (!profile) throw new Error('Profile not found');
    
    Object.assign(profile, updates);
    profile.updatedAt = new Date();
    return profile;
  }

  async delete(id: string): Promise<void> {
    const index = this.profiles.findIndex(p => p.id === id);
    if (index !== -1) {
      this.profiles.splice(index, 1);
    }
  }

  async findAll(): Promise<Profile[]> {
    return this.profiles;
  }

  async createVersion(version: Omit<ProfileVersion, 'id' | 'createdAt'>): Promise<ProfileVersion> {
    const newVersion: ProfileVersion = {
      id: `version-${this.profileVersions.length + 1}`,
      profileId: version.profileId,
      deltaJson: version.deltaJson,
      version: version.version,
      createdAt: new Date()
    };
    this.profileVersions.push(newVersion);
    return newVersion;
  }

  async getVersions(profileId: string): Promise<ProfileVersion[]> {
    return this.profileVersions.filter(v => v.profileId === profileId);
  }

  // Other methods not needed for versioning tests
  async createKYCRequest(request: Omit<import('../../src/domain/models/Profile').KYCRequest, 'id' | 'createdAt' | 'updatedAt'>): Promise<import('../../src/domain/models/Profile').KYCRequest> {
    throw new Error('Method not implemented.');
  }

  async findKYCRequestById(id: string): Promise<import('../../src/domain/models/Profile').KYCRequest | null> {
    throw new Error('Method not implemented.');
  }

  async findKYCRequestsByUserId(userId: string): Promise<import('../../src/domain/models/Profile').KYCRequest[]> {
    throw new Error('Method not implemented.');
  }

  async updateKYCRequest(id: string, updates: Partial<import('../../src/domain/models/Profile').KYCRequest>): Promise<import('../../src/domain/models/Profile').KYCRequest> {
    throw new Error('Method not implemented.');
  }

  async createPayoutAccount(account: Omit<import('../../src/domain/models/Profile').PayoutAccount, 'id' | 'createdAt' | 'updatedAt'>): Promise<import('../../src/domain/models/Profile').PayoutAccount> {
    throw new Error('Method not implemented.');
  }

  async findPayoutAccountById(id: string): Promise<import('../../src/domain/models/Profile').PayoutAccount | null> {
    throw new Error('Method not implemented.');
  }

  async findPayoutAccountsByUserId(userId: string): Promise<import('../../src/domain/models/Profile').PayoutAccount[]> {
    throw new Error('Method not implemented.');
  }

  async updatePayoutAccount(id: string, updates: Partial<import('../../src/domain/models/Profile').PayoutAccount>): Promise<import('../../src/domain/models/Profile').PayoutAccount> {
    throw new Error('Method not implemented.');
  }

  async deletePayoutAccount(id: string): Promise<void> {
    throw new Error('Method not implemented.');
  }

  async createReservedHandle(handle: Omit<import('../../src/domain/models/Profile').ReservedHandle, 'id' | 'createdAt'>): Promise<import('../../src/domain/models/Profile').ReservedHandle> {
    throw new Error('Method not implemented.');
  }

  async findReservedHandle(handle: string): Promise<import('../../src/domain/models/Profile').ReservedHandle | null> {
    throw new Error('Method not implemented.');
  }

  async isHandleReserved(handle: string): Promise<boolean> {
    return false;
  }

  async releaseReservedHandle(handle: string): Promise<void> {
    return;
  }
  
  async searchProfiles(query: string, limit?: number): Promise<Profile[]> {
    throw new Error('Method not implemented.');
  }
  
  async followUser(followerId: string, followingId: string): Promise<any> {
    throw new Error('Method not implemented.');
  }
  
  async unfollowUser(followerId: string, followingId: string): Promise<void> {
    throw new Error('Method not implemented.');
  }
  
  async getFollowers(userId: string, limit?: number): Promise<any[]> {
    throw new Error('Method not implemented.');
  }
  
  async getFollowing(userId: string, limit?: number): Promise<any[]> {
    throw new Error('Method not implemented.');
  }
  
  async isFollowing(followerId: string, followingId: string): Promise<boolean> {
    throw new Error('Method not implemented.');
  }
  
  async blockUser(blockerId: string, blockedId: string): Promise<any> {
    throw new Error('Method not implemented.');
  }
  
  async unblockUser(blockerId: string, blockedId: string): Promise<void> {
    throw new Error('Method not implemented.');
  }
  
  async getBlockedUsers(blockerId: string): Promise<any[]> {
    throw new Error('Method not implemented.');
  }
  
  async isBlocked(blockerId: string, blockedId: string): Promise<boolean> {
    throw new Error('Method not implemented.');
  }
  
  async calculateProfileCompleteness(profileId: string): Promise<any> {
    throw new Error('Method not implemented.');
  }
  
  async getProfileCompleteness(profileId: string): Promise<any | null> {
    throw new Error('Method not implemented.');
  }
}

describe('Profile Versioning Tests', () => {
  let profileService: ProfileServiceImpl;
  let mockRepository: MockProfileRepository;

  beforeEach(() => {
    mockRepository = new MockProfileRepository();
    profileService = new ProfileServiceImpl(mockRepository);
  });

  describe('Version Creation', () => {
    it('should create a version record when profile is updated', async () => {
      // Create initial profile
      const profile = await profileService.createProfile(
        'user-1',
        'johndoe',
        'John Doe',
        'Software engineer'
      );
      
      expect(profile.version).toBe(1);
      
      // Mock the repository methods for update
      const mockUpdatedProfile: Profile = {
        ...profile,
        displayName: 'John Smith',
        version: 2,
        updatedAt: new Date()
      };
      
      const mockVersion: ProfileVersion = {
        id: 'version-1',
        profileId: profile.id,
        deltaJson: {
          displayName: {
            from: 'John Doe',
            to: 'John Smith'
          }
        },
        version: 2,
        createdAt: new Date()
      };
      
      jest.spyOn(mockRepository, 'findById').mockResolvedValue(profile);
      jest.spyOn(mockRepository, 'createVersion').mockResolvedValue(mockVersion);
      jest.spyOn(mockRepository, 'update').mockResolvedValue(mockUpdatedProfile);
      
      // Update profile
      const updatedProfile = await profileService.updateProfile(profile.id, {
        displayName: 'John Smith'
      });
      
      // Verify version was created
      expect(updatedProfile.version).toBe(2);
      expect(mockRepository.createVersion).toHaveBeenCalledWith({
        profileId: profile.id,
        deltaJson: {
          displayName: {
            from: 'John Doe',
            to: 'John Smith'
          }
        },
        version: 2
      });
    });
    
    it('should create version records for multiple updates', async () => {
      // Create initial profile
      const profile = await profileService.createProfile(
        'user-1',
        'johndoe',
        'John Doe',
        'Software engineer'
      );
      
      expect(profile.version).toBe(1);
      
      // Mock repository methods
      jest.spyOn(mockRepository, 'findById').mockImplementation(async (id) => {
        return profile;
      });
      
      const createVersionSpy = jest.spyOn(mockRepository, 'createVersion');
      const updateSpy = jest.spyOn(mockRepository, 'update');
      
      // First update
      const mockUpdatedProfile1: Profile = {
        ...profile,
        displayName: 'John Smith',
        version: 2,
        updatedAt: new Date()
      };
      
      const mockVersion1: ProfileVersion = {
        id: 'version-1',
        profileId: profile.id,
        deltaJson: {
          displayName: {
            from: 'John Doe',
            to: 'John Smith'
          }
        },
        version: 2,
        createdAt: new Date()
      };
      
      updateSpy.mockResolvedValueOnce(mockUpdatedProfile1);
      createVersionSpy.mockResolvedValueOnce(mockVersion1);
      
      const updatedProfile1 = await profileService.updateProfile(profile.id, {
        displayName: 'John Smith'
      });
      
      expect(updatedProfile1.version).toBe(2);
      
      // Second update
      const mockUpdatedProfile2: Profile = {
        ...mockUpdatedProfile1,
        bio: 'Senior software engineer',
        version: 3,
        updatedAt: new Date()
      };
      
      const mockVersion2: ProfileVersion = {
        id: 'version-2',
        profileId: profile.id,
        deltaJson: {
          bio: {
            from: 'Software engineer',
            to: 'Senior software engineer'
          }
        },
        version: 3,
        createdAt: new Date()
      };
      
      updateSpy.mockResolvedValueOnce(mockUpdatedProfile2);
      createVersionSpy.mockResolvedValueOnce(mockVersion2);
      
      const updatedProfile2 = await profileService.updateProfile(profile.id, {
        bio: 'Senior software engineer'
      });
      
      expect(updatedProfile2.version).toBe(3);
      
      // Verify both versions were created
      expect(createVersionSpy).toHaveBeenCalledTimes(2);
    });
  });

  describe('Version Retrieval', () => {
    it('should retrieve all versions for a profile', async () => {
      // Create initial profile
      const profile = await profileService.createProfile(
        'user-1',
        'johndoe',
        'John Doe',
        'Software engineer'
      );
      
      // Mock versions
      const mockVersions: ProfileVersion[] = [
        {
          id: 'version-1',
          profileId: profile.id,
          deltaJson: {
            displayName: {
              from: 'John Doe',
              to: 'John Smith'
            }
          },
          version: 2,
          createdAt: new Date('2023-01-01')
        },
        {
          id: 'version-2',
          profileId: profile.id,
          deltaJson: {
            bio: {
              from: 'Software engineer',
              to: 'Senior software engineer'
            }
          },
          version: 3,
          createdAt: new Date('2023-01-02')
        }
      ];
      
      jest.spyOn(mockRepository, 'getVersions').mockResolvedValue(mockVersions);
      
      // Get profile versions
      const versions = await profileService.getProfileVersions(profile.id);
      
      expect(versions).toHaveLength(2);
      expect(versions[0].profileId).toBe(profile.id);
      expect(versions[1].profileId).toBe(profile.id);
      expect(versions[0].version).toBe(2);
      expect(versions[1].version).toBe(3);
    });
    
    it('should return empty array for profile with no versions', async () => {
      // Create initial profile
      const profile = await profileService.createProfile(
        'user-1',
        'johndoe',
        'John Doe',
        'Software engineer'
      );
      
      jest.spyOn(mockRepository, 'getVersions').mockResolvedValue([]);
      
      // Get profile versions
      const versions = await profileService.getProfileVersions(profile.id);
      
      expect(versions).toHaveLength(0);
    });
  });

  describe('Delta Tracking', () => {
    it('should track changes in delta JSON', async () => {
      // Create initial profile
      const profile = await profileService.createProfile(
        'user-1',
        'johndoe',
        'John Doe',
        'Software engineer'
      );
      
      // Mock repository methods
      const mockUpdatedProfile: Profile = {
        ...profile,
        displayName: 'John Smith',
        bio: 'Senior software engineer',
        version: 2,
        updatedAt: new Date()
      };
      
      const mockVersion: ProfileVersion = {
        id: 'version-1',
        profileId: profile.id,
        deltaJson: {
          displayName: {
            from: 'John Doe',
            to: 'John Smith'
          },
          bio: {
            from: 'Software engineer',
            to: 'Senior software engineer'
          }
        },
        version: 2,
        createdAt: new Date()
      };
      
      jest.spyOn(mockRepository, 'findById').mockResolvedValue(profile);
      const createVersionSpy = jest.spyOn(mockRepository, 'createVersion').mockResolvedValue(mockVersion);
      jest.spyOn(mockRepository, 'update').mockResolvedValue(mockUpdatedProfile);
      
      // Update profile with multiple fields
      const updatedProfile = await profileService.updateProfile(profile.id, {
        displayName: 'John Smith',
        bio: 'Senior software engineer'
      });
      
      // Verify delta JSON captures all changes
      expect(createVersionSpy).toHaveBeenCalledWith({
        profileId: profile.id,
        deltaJson: {
          displayName: {
            from: 'John Doe',
            to: 'John Smith'
          },
          bio: {
            from: 'Software engineer',
            to: 'Senior software engineer'
          }
        },
        version: 2
      });
    });
    
    it('should only track changes to existing fields', async () => {
      // Create initial profile
      const profile = await profileService.createProfile(
        'user-1',
        'johndoe',
        'John Doe',
        'Software engineer'
      );
      
      // Mock repository methods
      const mockUpdatedProfile: Profile = {
        ...profile,
        displayName: 'John Smith',
        version: 2,
        updatedAt: new Date()
      };
      
      const mockVersion: ProfileVersion = {
        id: 'version-1',
        profileId: profile.id,
        deltaJson: {
          displayName: {
            from: 'John Doe',
            to: 'John Smith'
          }
        },
        version: 2,
        createdAt: new Date()
      };
      
      jest.spyOn(mockRepository, 'findById').mockResolvedValue(profile);
      const createVersionSpy = jest.spyOn(mockRepository, 'createVersion').mockResolvedValue(mockVersion);
      jest.spyOn(mockRepository, 'update').mockResolvedValue(mockUpdatedProfile);
      
      // Update profile with mix of existing and non-existing fields
      const updatedProfile = await profileService.updateProfile(profile.id, {
        displayName: 'John Smith',
        nonExistentField: 'some value' // This should be ignored
      } as any);
      
      // Verify delta JSON only captures changes to existing fields
      expect(createVersionSpy).toHaveBeenCalledWith({
        profileId: profile.id,
        deltaJson: {
          displayName: {
            from: 'John Doe',
            to: 'John Smith'
          }
        },
        version: 2
      });
    });
  });

  describe('Version History Integrity', () => {
    it('should maintain sequential version numbers', async () => {
      // Create initial profile
      const profile = await profileService.createProfile(
        'user-1',
        'johndoe',
        'John Doe',
        'Software engineer'
      );
      
      expect(profile.version).toBe(1);
      
      // Mock repository methods for multiple updates
      jest.spyOn(mockRepository, 'findById').mockImplementation(async (id) => {
        return profile;
      });
      
      const updateSpy = jest.spyOn(mockRepository, 'update');
      const createVersionSpy = jest.spyOn(mockRepository, 'createVersion');
      
      // Perform 5 updates
      for (let i = 0; i < 5; i++) {
        const versionNumber = i + 2; // Starting from version 2
        
        const mockUpdatedProfile: Profile = {
          ...profile,
          displayName: `John Doe v${versionNumber}`,
          version: versionNumber,
          updatedAt: new Date()
        };
        
        const mockVersion: ProfileVersion = {
          id: `version-${i + 1}`,
          profileId: profile.id,
          deltaJson: {
            displayName: {
              from: i === 0 ? 'John Doe' : `John Doe v${versionNumber - 1}`,
              to: `John Doe v${versionNumber}`
            }
          },
          version: versionNumber,
          createdAt: new Date()
        };
        
        updateSpy.mockResolvedValueOnce(mockUpdatedProfile);
        createVersionSpy.mockResolvedValueOnce(mockVersion);
        
        const updatedProfile = await profileService.updateProfile(profile.id, {
          displayName: `John Doe v${versionNumber}`
        });
        
        expect(updatedProfile.version).toBe(versionNumber);
      }
      
      // Verify all versions are sequential
      expect(updateSpy).toHaveBeenCalledTimes(5);
      expect(createVersionSpy).toHaveBeenCalledTimes(5);
    });
    
    it('should preserve original profile data in deltas', async () => {
      // Create initial profile
      const profile = await profileService.createProfile(
        'user-1',
        'johndoe',
        'John Doe',
        'Software engineer'
      );
      
      // Mock repository methods
      const mockUpdatedProfile: Profile = {
        ...profile,
        displayName: 'Jane Doe',
        bio: 'Product manager',
        version: 2,
        updatedAt: new Date()
      };
      
      const mockVersion: ProfileVersion = {
        id: 'version-1',
        profileId: profile.id,
        deltaJson: {
          displayName: {
            from: 'John Doe',
            to: 'Jane Doe'
          },
          bio: {
            from: 'Software engineer',
            to: 'Product manager'
          }
        },
        version: 2,
        createdAt: new Date()
      };
      
      jest.spyOn(mockRepository, 'findById').mockResolvedValue(profile);
      const createVersionSpy = jest.spyOn(mockRepository, 'createVersion').mockResolvedValue(mockVersion);
      jest.spyOn(mockRepository, 'update').mockResolvedValue(mockUpdatedProfile);
      
      // Update profile
      const updatedProfile = await profileService.updateProfile(profile.id, {
        displayName: 'Jane Doe',
        bio: 'Product manager'
      });
      
      // Verify original data is preserved in deltas
      expect(createVersionSpy).toHaveBeenCalledWith({
        profileId: profile.id,
        deltaJson: {
          displayName: {
            from: 'John Doe', // Original value
            to: 'Jane Doe'    // New value
          },
          bio: {
            from: 'Software engineer', // Original value
            to: 'Product manager'      // New value
          }
        },
        version: 2
      });
    });
  });
});