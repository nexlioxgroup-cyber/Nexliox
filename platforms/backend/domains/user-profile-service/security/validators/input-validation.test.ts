import { validateProfileUpdate } from './profile-validator';

describe('Input Validation Tests', () => {
  describe('Profile Update Validation', () => {
    it('should accept valid profile update data', () => {
      const validData = {
        displayName: 'John Doe',
        bio: 'Software engineer and creator',
        avatarRef: 's3://bucket/avatar.jpg',
        privacyFlags: {
          searchVisibility: true,
          profileVisibility: 'public',
          contactVisibility: 'followers_only'
        }
      };

      const result = validateProfileUpdate(validData);
      expect(result.isValid).toBe(true);
      expect(result.errors).toHaveLength(0);
    });

    it('should reject profile update with invalid display name', () => {
      const invalidData = {
        displayName: '', // Empty string is invalid
        bio: 'Software engineer and creator'
      };

      const result = validateProfileUpdate(invalidData);
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('displayName must be at least 1 character long');
    });

    it('should reject profile update with invalid privacy flags', () => {
      const invalidData = {
        displayName: 'John Doe',
        privacyFlags: {
          profileVisibility: 'invalid_value' // Not one of the allowed enum values
        }
      };

      const result = validateProfileUpdate(invalidData);
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('privacyFlags.profileVisibility must be one of [public, followers_only, private]');
    });

    it('should reject profile update with excessive bio length', () => {
      const invalidData = {
        displayName: 'John Doe',
        bio: 'A'.repeat(2001) // Exceeds maximum length of 2000
      };

      const result = validateProfileUpdate(invalidData);
      expect(result.isValid).toBe(false);
      expect(result.errors).toContain('bio must be at most 2000 characters long');
    });

    it('should sanitize potentially malicious input', () => {
      const maliciousData = {
        displayName: '<script>alert("xss")</script>John Doe',
        bio: 'Check out my website: <a href="javascript:alert(\'xss\')">Click me</a>'
      };

      const result = validateProfileUpdate(maliciousData);
      expect(result.isValid).toBe(true);
      
      // Check that the malicious content has been sanitized
      expect(result.sanitizedData.displayName).not.toContain('<script>');
      expect(result.sanitizedData.bio).not.toContain('javascript:');
    });
  });
});