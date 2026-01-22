import { Router } from 'express';
import { WebAuthnService } from '../application/services/WebAuthnService';
import { BiometricService } from '../application/services/BiometricService';
import { authenticate } from '../middleware/auth';
import { validateRequest } from '../middleware/validation';
import { z } from 'zod';

const router = Router();

// Validation schemas
const registrationOptionsSchema = z.object({
  body: z.object({
    userId: z.string().uuid(),
    username: z.string().min(3),
    displayName: z.string().min(1),
  }),
});

const registrationVerificationSchema = z.object({
  body: z.object({
    userId: z.string().uuid(),
    credential: z.object({
      id: z.string(),
      rawId: z.string(),
      response: z.object({
        clientDataJSON: z.string(),
        attestationObject: z.string(),
      }),
      type: z.literal('public-key'),
    }),
    expectedChallenge: z.string(),
  }),
});

const authenticationOptionsSchema = z.object({
  body: z.object({
    userId: z.string().uuid(),
  }),
});

const authenticationVerificationSchema = z.object({
  body: z.object({
    userId: z.string().uuid(),
    credential: z.object({
      id: z.string(),
      rawId: z.string(),
      response: z.object({
        clientDataJSON: z.string(),
        authenticatorData: z.string(),
        signature: z.string(),
        userHandle: z.string().optional(),
      }),
      type: z.literal('public-key'),
    }),
    expectedChallenge: z.string(),
  }),
});

const biometricEnrollSchema = z.object({
  body: z.object({
    deviceName: z.string().min(1),
    deviceType: z.enum(['fingerprint', 'face', 'iris', 'voice', 'unknown']),
    platform: z.enum(['ios', 'android', 'windows', 'macos', 'linux']),
    webAuthnCredential: z.object({
      id: z.string(),
      publicKey: z.string(),
      credentialId: z.string(),
    }),
  }),
});

const biometricAuthSchema = z.object({
  body: z.object({
    deviceId: z.string().uuid().optional(),
    biometricData: z.string(),
    challenge: z.string(),
  }),
});

/**
 * @route   POST /api/auth/webauthn/registration/options
 * @desc    Generate WebAuthn registration options
 * @access  Public
 */
router.post(
  '/webauthn/registration/options',
  validateRequest(registrationOptionsSchema),
  async (req, res, next) => {
    try {
      const { userId, username, displayName } = req.body;
      const webAuthnService = req.app.get('webAuthnService') as WebAuthnService;

      const options = webAuthnService.generateRegistrationOptions({
        id: userId,
        name: username,
        displayName,
      });

      // Store challenge in session or cache
      // In production, use Redis or similar
      req.session.webAuthnChallenge = options.challenge;
      req.session.userId = userId;

      res.json({
        success: true,
        options,
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * @route   POST /api/auth/webauthn/registration/verify
 * @desc    Verify WebAuthn registration response
 * @access  Public
 */
router.post(
  '/webauthn/registration/verify',
  validateRequest(registrationVerificationSchema),
  async (req, res, next) => {
    try {
      const { userId, credential, expectedChallenge } = req.body;
      const webAuthnService = req.app.get('webAuthnService') as WebAuthnService;

      // Verify challenge matches session
      if (expectedChallenge !== req.session.webAuthnChallenge) {
        return res.status(400).json({
          success: false,
          message: 'Invalid challenge',
        });
      }

      const verifiedCredential =
        await webAuthnService.verifyRegistrationResponse(
          credential,
          expectedChallenge
        );

      verifiedCredential.userId = userId;

      // Save credential to database
      // In production, save to database using repository

      // Clear challenge from session
      delete req.session.webAuthnChallenge;

      res.json({
        success: true,
        credential: {
          id: verifiedCredential.id,
          createdAt: verifiedCredential.createdAt,
        },
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * @route   POST /api/auth/webauthn/authentication/options
 * @desc    Generate WebAuthn authentication options
 * @access  Public
 */
router.post(
  '/webauthn/authentication/options',
  validateRequest(authenticationOptionsSchema),
  async (req, res, next) => {
    try {
      const { userId } = req.body;
      const webAuthnService = req.app.get('webAuthnService') as WebAuthnService;

      // Fetch user's credentials from database
      // In production, fetch from database using repository
      const userCredentials: any[] = [];

      if (userCredentials.length === 0) {
        return res.status(404).json({
          success: false,
          message: 'No credentials found for user',
        });
      }

      const options =
        webAuthnService.generateAuthenticationOptions(userCredentials);

      // Store challenge in session
      req.session.webAuthnChallenge = options.challenge;
      req.session.userId = userId;

      res.json({
        success: true,
        options,
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * @route   POST /api/auth/webauthn/authentication/verify
 * @desc    Verify WebAuthn authentication response
 * @access  Public
 */
router.post(
  '/webauthn/authentication/verify',
  validateRequest(authenticationVerificationSchema),
  async (req, res, next) => {
    try {
      const { userId, credential, expectedChallenge } = req.body;
      const webAuthnService = req.app.get('webAuthnService') as WebAuthnService;

      // Verify challenge matches session
      if (expectedChallenge !== req.session.webAuthnChallenge) {
        return res.status(400).json({
          success: false,
          message: 'Invalid challenge',
        });
      }

      // Fetch credential from database
      // In production, fetch from database using credential ID
      const storedCredential: any = null;

      if (!storedCredential) {
        return res.status(404).json({
          success: false,
          message: 'Credential not found',
        });
      }

      const verification = await webAuthnService.verifyAuthenticationResponse(
        credential,
        expectedChallenge,
        storedCredential
      );

      if (!verification.verified) {
        return res.status(401).json({
          success: false,
          message: 'Authentication failed',
        });
      }

      // Update counter in database
      // In production, update using repository

      // Clear challenge from session
      delete req.session.webAuthnChallenge;

      // Generate auth tokens
      // In production, use TokenService to generate tokens

      res.json({
        success: true,
        message: 'Authentication successful',
        // tokens: { accessToken, refreshToken }
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * @route   POST /api/auth/biometric/enroll
 * @desc    Enroll biometric device
 * @access  Private
 */
router.post(
  '/biometric/enroll',
  authenticate,
  validateRequest(biometricEnrollSchema),
  async (req, res, next) => {
    try {
      const { deviceName, deviceType, platform, webAuthnCredential } = req.body;
      const biometricService = req.app.get('biometricService') as BiometricService;
      const userId = req.user.id;

      const device = await biometricService.enrollBiometricDevice(
        {
          userId,
          deviceName,
          deviceType,
          platform,
        },
        webAuthnCredential
      );

      res.json({
        success: true,
        device: {
          id: device.id,
          deviceName: device.deviceName,
          deviceType: device.deviceType,
          platform: device.platform,
          trustScore: device.trustScore,
          enrolledAt: device.enrolledAt,
        },
      });
    } catch (error) {
      next(error);
    }
  }
);

/**
 * @route   POST /api/auth/biometric/authenticate
 * @desc    Authenticate using biometric
 * @access  Public
 */
router.post(
  '/biometric/authenticate',
  validateRequest(biometricAuthSchema),
  async (req, res, next) => {
    try {
      const { deviceId, biometricData, challenge } = req.body;
      const biometricService = req.app.get('biometricService') as BiometricService;

      // Fetch device from database
      // In production, fetch from database
      const device: any = null;

      if (!device) {
        return res.status(404).json({
          success: false,
          message: 'Device not found',
        });
      }

      const result = await biometricService.authenticateBiometric(
        {
          userId: device.userId,
          deviceId,
          biometricData,
          challenge,
        },
        device
      );

      if (!result.success) {
        return res.status(401).json(result);
      }

      res.json(result);
    } catch (error) {
      next(error);
    }
  }
);

/**
 * @route   GET /api/auth/biometric/devices
 * @desc    Get user's biometric devices
 * @access  Private
 */
router.get('/biometric/devices', authenticate, async (req, res, next) => {
  try {
    const biometricService = req.app.get('biometricService') as BiometricService;
    const userId = req.user.id;

    const devices = await biometricService.getUserBiometricDevices(userId);

    res.json({
      success: true,
      devices: devices.map((device) => ({
        id: device.id,
        deviceName: device.deviceName,
        deviceType: device.deviceType,
        platform: device.platform,
        trustScore: device.trustScore,
        enrolledAt: device.enrolledAt,
        lastUsedAt: device.lastUsedAt,
        isActive: device.isActive,
      })),
    });
  } catch (error) {
    next(error);
  }
});

/**
 * @route   DELETE /api/auth/biometric/devices/:deviceId
 * @desc    Revoke biometric device
 * @access  Private
 */
router.delete(
  '/biometric/devices/:deviceId',
  authenticate,
  async (req, res, next) => {
    try {
      const biometricService = req.app.get('biometricService') as BiometricService;
      const { deviceId } = req.params;
      const userId = req.user.id;

      // Verify device belongs to user
      // In production, verify ownership in database

      const revoked = await biometricService.revokeBiometricDevice(deviceId);

      if (!revoked) {
        return res.status(404).json({
          success: false,
          message: 'Failed to revoke device',
        });
      }

      res.json({
        success: true,
        message: 'Device revoked successfully',
      });
    } catch (error) {
      next(error);
    }
  }
);

export default router;
