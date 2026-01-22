import { KycService, KycVerificationError } from '../../src/application/services/KycService';

describe('KycService', () => {
  let kycService: KycService;

  beforeEach(() => {
    kycService = new KycService();
  });

  describe('verifyUserKyc', () => {
    it('should verify a fully verified user', async () => {
      const request = {
        userId: 'verified_user_123',
        requiredLevel: 'basic' as const
      };

      const result = await kycService.verifyUserKyc(request);

      expect(result.isVerified).toBe(true);
      expect(result.level).toBe('full');
      expect(result.verificationDate).toBeDefined();
      expect(result.expiresAt).toBeDefined();
    });

    it('should verify a basic user for basic level', async () => {
      const request = {
        userId: 'basic_user_123',
        requiredLevel: 'basic' as const
      };

      const result = await kycService.verifyUserKyc(request);

      expect(result.isVerified).toBe(true);
      expect(result.level).toBe('basic');
      expect(result.verificationDate).toBeDefined();
      expect(result.expiresAt).toBeDefined();
    });

    it('should reject a basic user for enhanced level', async () => {
      const request = {
        userId: 'basic_user_123',
        requiredLevel: 'enhanced' as const
      };

      await expect(kycService.verifyUserKyc(request)).rejects.toThrow(KycVerificationError);
      await expect(kycService.verifyUserKyc(request)).rejects.toThrow(
        'User basic_user_123 has not completed required KYC level: enhanced'
      );
    });

    it('should verify an enhanced user for basic level', async () => {
      const request = {
        userId: 'enhanced_user_123',
        requiredLevel: 'basic' as const
      };

      const result = await kycService.verifyUserKyc(request);

      expect(result.isVerified).toBe(true);
      expect(result.level).toBe('enhanced');
    });

    it('should verify an enhanced user for enhanced level', async () => {
      const request = {
        userId: 'enhanced_user_123',
        requiredLevel: 'enhanced' as const
      };

      const result = await kycService.verifyUserKyc(request);

      expect(result.isVerified).toBe(true);
      expect(result.level).toBe('enhanced');
    });

    it('should reject an enhanced user for full level', async () => {
      const request = {
        userId: 'enhanced_user_123',
        requiredLevel: 'full' as const
      };

      await expect(kycService.verifyUserKyc(request)).rejects.toThrow(KycVerificationError);
      await expect(kycService.verifyUserKyc(request)).rejects.toThrow(
        'User enhanced_user_123 has not completed required KYC level: full'
      );
    });

    it('should reject an unverified user', async () => {
      const request = {
        userId: 'unverified_user_123',
        requiredLevel: 'basic' as const
      };

      await expect(kycService.verifyUserKyc(request)).rejects.toThrow(KycVerificationError);
      await expect(kycService.verifyUserKyc(request)).rejects.toThrow(
        'User unverified_user_123 has not completed required KYC level: basic'
      );
    });
  });

  describe('isKycExpired', () => {
    it('should return false for verification without expiration date', () => {
      const verificationResult = {
        isVerified: true,
        level: 'basic' as const
      };

      expect(kycService.isKycExpired(verificationResult)).toBe(false);
    });

    it('should return false for non-expired verification', () => {
      const verificationResult = {
        isVerified: true,
        level: 'basic' as const,
        expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000) // 1 day in the future
      };

      expect(kycService.isKycExpired(verificationResult)).toBe(false);
    });

    it('should return true for expired verification', () => {
      const verificationResult = {
        isVerified: true,
        level: 'basic' as const,
        expiresAt: new Date(Date.now() - 24 * 60 * 60 * 1000) // 1 day in the past
      };

      expect(kycService.isKycExpired(verificationResult)).toBe(true);
    });
  });
});