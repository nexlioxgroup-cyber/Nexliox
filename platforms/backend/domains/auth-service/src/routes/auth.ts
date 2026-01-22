import { FastifyPluginAsync } from 'fastify';
import * as bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';
import jwt from 'jsonwebtoken';
import { AccountRepository } from '../repositories/AccountRepository';
import { PersonaRepository } from '../repositories/PersonaRepository';
import { Account } from '../models';
import { Persona, PersonaVisibility } from '../domain/models/Persona';
import { config } from '../config';
import { logger } from '../utils/logger';
import { AuthService } from '../application/services/AuthService';

// Initialize the auth service - this would be properly injected in a real implementation
const authService = new (require('../application/services/AuthServiceImpl').AuthServiceImpl)(
  // Properly initialize with all required dependencies
  new (require('../domain/repositories/UserRepositoryImpl').UserRepositoryImpl)(),
  new (require('../domain/repositories/AuthSessionRepositoryImpl').AuthSessionRepositoryImpl)(),
  new (require('../domain/repositories/RefreshTokenRepositoryImpl').RefreshTokenRepositoryImpl)(),
  new (require('../domain/repositories/OTPRequestRepositoryImpl').OTPRequestRepositoryImpl)(),
  new (require('../domain/repositories/FailedLoginRepositoryImpl').FailedLoginRepositoryImpl)(),
  new (require('../domain/repositories/DeviceContactRepositoryImpl').DeviceContactRepositoryImpl)(),
  new (require('../domain/repositories/AccountMergeRepositoryImpl').AccountMergeRepositoryImpl)(),
  new (require('../domain/repositories/TwoFactorAuthRepositoryImpl').TwoFactorAuthRepositoryImpl)(),
  new (require('../domain/repositories/PersonaRepositoryImpl').PersonaRepositoryImpl)(),
  new (require('../application/services/PasswordServiceImpl').PasswordServiceImpl)(),
  new (require('../application/services/TokenServiceImpl').TokenServiceImpl)(),
  new (require('../application/services/OTPServiceImpl').OTPServiceImpl)(),
  new (require('../application/services/SecurityServiceImpl').SecurityServiceImpl)(),
);

// Define a type for JWT payload
interface JwtPayload {
  accountId: string;
  personaId: string;
  type?: string;
}

const authRoutes: FastifyPluginAsync = async (fastify) => {
  const accountRepo = new AccountRepository();
  const personaRepo = new PersonaRepository();

  // Authentication middleware
  const authenticate = async (req: any, res: any) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      res.status(401).send({
        error: {
          code: 'UNAUTHORIZED',
          message: 'Authorization header missing or invalid'
        }
      });
      return;
    }

    const token = authHeader.split(' ')[1];
    try {
      const decoded = jwt.verify(token, config.JWT_SECRET) as JwtPayload;
      (req as any).user = decoded;
    } catch (error) {
      res.status(401).send({
        error: {
          code: 'INVALID_TOKEN',
          message: 'Invalid or expired token'
        }
      });
      return;
    }
  };

  // Register endpoint
  fastify.post('/register', async (req, res) => {
    try {
      const { phone, email, password, name } = req.body as {
        phone?: string;
        email?: string;
        password: string;
        name: string;
      };

      // Validate input
      if (!password || password.length < 8) {
        return res.status(400).send({
          error: {
            code: 'INVALID_PASSWORD',
            message: 'Password must be at least 8 characters long'
          }
        });
      }

      if (!phone && !email) {
        return res.status(400).send({
          error: {
            code: 'INVALID_CREDENTIALS',
            message: 'Either phone or email is required'
          }
        });
      }

      // Check if account already exists
      if (phone) {
        const existingAccount = await accountRepo.findAccountByPhone(phone);
        if (existingAccount) {
          return res.status(409).send({
            error: {
              code: 'ACCOUNT_EXISTS',
              message: 'Account with this phone number already exists'
            }
          });
        }
      }

      if (email) {
        const existingAccount = await accountRepo.findAccountByEmail(email);
        if (existingAccount) {
          return res.status(409).send({
            error: {
              code: 'ACCOUNT_EXISTS',
              message: 'Account with this email already exists'
            }
          });
        }
      }

      // Hash password
      const saltRounds = config.BCRYPT_SALT_ROUNDS;
      const passwordHash = await bcrypt.hash(password, saltRounds);

      // Create account
      const account = await accountRepo.createAccount({
        phone,
        email,
        passwordHash,
        isVerified: false,
        kycStatus: 'none',
        accountTtl: undefined
      });

      // Create default persona
      const persona = await personaRepo.createPersona({
        accountId: account.id,
        name: name,
        handle: `${name.replace(/\s+/g, '_').toLowerCase()}_${Math.floor(Math.random() * 1000)}`,
        avatar: undefined,
        bio: undefined,
        type: 'public',
        visibility: 'public',
        surfaces: ['shell', 'quickcast', 'pixora', 'streamsphere'], // Default surfaces
        privacySettings: {
          profileVisibility: PersonaVisibility.PUBLIC,
          showOnlineStatus: true,
          showLastSeen: true,
          allowDirectMessages: true,
          allowComments: true,
          allowMentions: true,
          shareLocation: false,
          showInLocalDiscovery: false,
          allowMediaDownload: false,
          enableWatermarking: false,
          allowScreenshots: false,
          allowBehavioralTracking: true,
          allowAIAnalysis: true,
          allowPersonalization: true,
        }
      });

      // Generate JWT token
      const token = jwt.sign({
        accountId: account.id,
        personaId: persona.id
      } as JwtPayload, config.JWT_SECRET, { expiresIn: config.JWT_EXPIRES_IN });

      const refreshToken = jwt.sign({
        accountId: account.id,
        type: 'refresh'
      } as JwtPayload, config.REFRESH_TOKEN_SECRET, { expiresIn: config.REFRESH_TOKEN_EXPIRES_IN });

      logger.info('New account registered', { accountId: account.id, email, phone });

      return res.status(201).send({
        data: {
          accountId: account.id,
          personaId: persona.id,
          token,
          refreshToken
        }
      });
    } catch (error) {
      logger.error('Registration error', { error });
      return res.status(500).send({
        error: {
          code: 'REGISTRATION_ERROR',
          message: 'An error occurred during registration'
        }
      });
    }
  });

  // Login endpoint
  fastify.post('/login', async (req, res) => {
    try {
      const { identifier, password } = req.body as {
        identifier: string; // phone or email
        password: string;
      };

      // Find account by phone or email
      let account: Account | null = null;
      
      if (identifier.includes('@')) {
        // It's an email
        account = await accountRepo.findAccountByEmail(identifier);
      } else {
        // It's a phone number
        account = await accountRepo.findAccountByPhone(identifier);
      }

      if (!account) {
        return res.status(401).send({
          error: {
            code: 'INVALID_CREDENTIALS',
            message: 'Invalid credentials'
          }
        });
      }

      // Verify password
      const isPasswordValid = await bcrypt.compare(password, account.passwordHash);
      if (!isPasswordValid) {
        return res.status(401).send({
          error: {
            code: 'INVALID_CREDENTIALS',
            message: 'Invalid credentials'
          }
        });
      }

      // Get the first persona for this account
      const personas = await personaRepo.findPersonasByAccountId(account.id);
      if (personas.length === 0) {
        return res.status(500).send({
          error: {
            code: 'NO_PERSONA',
            message: 'Account has no personas'
          }
        });
      }

      const persona = personas[0]; // Use the first persona

      // Generate JWT token
      const token = jwt.sign({
        accountId: account.id,
        personaId: persona.id
      } as JwtPayload, config.JWT_SECRET, { expiresIn: config.JWT_EXPIRES_IN });

      const refreshToken = jwt.sign({
        accountId: account.id,
        type: 'refresh'
      } as JwtPayload, config.REFRESH_TOKEN_SECRET, { expiresIn: config.REFRESH_TOKEN_EXPIRES_IN });

      logger.info('User logged in', { accountId: account.id, identifier });

      return res.status(200).send({
        data: {
          accountId: account.id,
          personaId: persona.id,
          token,
          refreshToken
        }
      });
    } catch (error) {
      logger.error('Login error', { error });
      return res.status(500).send({
        error: {
          code: 'LOGIN_ERROR',
          message: 'An error occurred during login'
        }
      });
    }
  });

  // Get current user info
  fastify.get('/me', async (req, res) => {
    await authenticate(req, res);
    if (res.sent) return; // If authentication failed, return early

    try {
      const decoded = (req as any).user as JwtPayload;

      const account = await accountRepo.findAccountById(decoded.accountId);
      if (!account) {
        return res.status(404).send({
          error: {
            code: 'ACCOUNT_NOT_FOUND',
            message: 'Account not found'
          }
        });
      }

      const personas = await personaRepo.findPersonasByAccountId(account.id);

      return res.status(200).send({
        data: {
          id: account.id,
          phone: account.phone,
          email: account.email,
          isVerified: account.isVerified,
          kycStatus: account.kycStatus,
          personas: personas.map(p => ({
            id: p.id,
            name: p.name,
            handle: p.handle,
            type: p.type,
            visibility: p.visibility
          }))
        }
      });
    } catch (error) {
      logger.error('Get user info error', { error });
      return res.status(500).send({
        error: {
          code: 'GET_USER_ERROR',
          message: 'An error occurred while fetching user info'
        }
      });
    }
  });

  // Set account TTL
  fastify.post('/ttl', async (req, res) => {
    await authenticate(req, res);
    if (res.sent) return; // If authentication failed, return early

    try {
      const decoded = (req as any).user as JwtPayload;

      const { ttl } = req.body as { ttl: string }; // e.g., "24h", "1w", "1m"

      // Parse TTL string to date
      let ttlDate: Date | undefined;
      if (ttl === 'never') {
        ttlDate = undefined;
      } else {
        const now = new Date();
        if (ttl.endsWith('h')) {
          const hours = parseInt(ttl.replace('h', ''), 10);
          ttlDate = new Date(now.getTime() + hours * 60 * 60 * 1000);
        } else if (ttl.endsWith('d')) {
          const days = parseInt(ttl.replace('d', ''), 10);
          ttlDate = new Date(now.getTime() + days * 24 * 60 * 60 * 1000);
        } else if (ttl.endsWith('w')) {
          const weeks = parseInt(ttl.replace('w', ''), 10);
          ttlDate = new Date(now.getTime() + weeks * 7 * 24 * 60 * 60 * 1000);
        } else if (ttl.endsWith('m')) {
          const months = parseInt(ttl.replace('m', ''), 10);
          ttlDate = new Date(now.setMonth(now.getMonth() + months));
        } else {
          return res.status(400).send({
            error: {
              code: 'INVALID_TTL',
              message: 'Invalid TTL format. Use: 24h, 1w, 1m, etc.'
            }
          });
        }
      }

      // Update account
      const updatedAccount = await accountRepo.updateAccount(decoded.accountId, {
        accountTtl: ttlDate
      });

      if (!updatedAccount) {
        return res.status(404).send({
          error: {
            code: 'ACCOUNT_NOT_FOUND',
            message: 'Account not found'
          }
        });
      }

      logger.info('Account TTL updated', { accountId: decoded.accountId, ttl: ttlDate });

      return res.status(200).send({
        data: {
          accountId: updatedAccount.id,
          ttl: updatedAccount.accountTtl
        }
      });
    } catch (error) {
      logger.error('Set account TTL error', { error });
      return res.status(500).send({
        error: {
          code: 'SET_TTL_ERROR',
          message: 'An error occurred while setting account TTL'
        }
      });
    }
  });

  // Enable biometric authentication
  fastify.post('/biometric/enable', async (req, res) => {
    await authenticate(req, res);
    if (res.sent) return; // If authentication failed, return early

    try {
      const decoded = (req as any).user as JwtPayload;
      const { biometricData } = req.body as { biometricData: string };

      // Validate biometric data
      if (!biometricData) {
        return res.status(400).send({
          error: {
            code: 'INVALID_BIOMETRIC_DATA',
            message: 'Biometric data is required'
          }
        });
      }

      // Enable biometric authentication
      const result = await authService.enableBiometricAuth(decoded.accountId, biometricData);

      logger.info('Biometric authentication enabled', { accountId: decoded.accountId });

      return res.status(200).send({
        data: {
          biometricId: result.biometricId
        }
      });
    } catch (error) {
      logger.error('Enable biometric auth error', { error });
      return res.status(500).send({
        error: {
          code: 'ENABLE_BIOMETRIC_ERROR',
          message: 'An error occurred while enabling biometric authentication'
        }
      });
    }
  });

  // Verify biometric authentication
  fastify.post('/biometric/verify', async (req, res) => {
    try {
      const { userId, biometricData } = req.body as { userId: string; biometricData: string };

      // Validate inputs
      if (!userId || !biometricData) {
        return res.status(400).send({
          error: {
            code: 'INVALID_INPUT',
            message: 'User ID and biometric data are required'
          }
        });
      }

      // Verify biometric authentication
      const isValid = await authService.verifyBiometricAuth(userId, biometricData);

      if (!isValid) {
        return res.status(401).send({
          error: {
            code: 'BIOMETRIC_VERIFICATION_FAILED',
            message: 'Biometric verification failed'
          }
        });
      }

      logger.info('Biometric authentication verified', { userId });

      return res.status(200).send({
        data: {
          verified: true
        }
      });
    } catch (error) {
      logger.error('Verify biometric auth error', { error });
      return res.status(500).send({
        error: {
          code: 'VERIFY_BIOMETRIC_ERROR',
          message: 'An error occurred while verifying biometric authentication'
        }
      });
    }
  });

  // Store biometric template
  fastify.post('/biometric/template', async (req, res) => {
    await authenticate(req, res);
    if (res.sent) return; // If authentication failed, return early

    try {
      const decoded = (req as any).user as JwtPayload;
      const { biometricTemplate, deviceInfo } = req.body as { biometricTemplate: string; deviceInfo: string };

      // Validate inputs
      if (!biometricTemplate || !deviceInfo) {
        return res.status(400).send({
          error: {
            code: 'INVALID_INPUT',
            message: 'Biometric template and device info are required'
          }
        });
      }

      // Store biometric template
      await authService.storeBiometricTemplate(decoded.accountId, biometricTemplate, deviceInfo);

      logger.info('Biometric template stored', { accountId: decoded.accountId });

      return res.status(200).send({
        data: {
          message: 'Biometric template stored successfully'
        }
      });
    } catch (error) {
      logger.error('Store biometric template error', { error });
      return res.status(500).send({
        error: {
          code: 'STORE_BIOMETRIC_TEMPLATE_ERROR',
          message: 'An error occurred while storing biometric template'
        }
      });
    }
  });
};

// Export for use in main app
export { authRoutes };