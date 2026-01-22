/**
 * Auth Service - Consumer Contract Test
 * 
 * Tests the auth-service API contracts from consumer perspective
 * using Pact for contract testing.
 */

import { PactV4, MatchersV3, SpecificationVersion } from '@pact-foundation/pact';
import path from 'path';
import { AuthServiceClient } from '../../src/clients/auth-service.client';

const { like, regex, eachLike, string, integer, boolean, datetime, uuid } = MatchersV3;

describe('Auth Service Consumer Contract', () => {
  const pact = new PactV4({
    consumer: 'social-feed-service',
    provider: 'auth-service',
    spec: SpecificationVersion.SPECIFICATION_VERSION_V4,
    logLevel: 'warn',
    dir: path.resolve(__dirname, '../../../pacts'),
  });

  describe('User Authentication', () => {
    it('should authenticate user with valid credentials', async () => {
      await pact
        .addInteraction()
        .given('a user with email test@example.com exists')
        .uponReceiving('a request to authenticate with valid credentials')
        .withRequest('POST', '/api/v1/auth/login', (builder) => {
          builder
            .headers({
              'Content-Type': 'application/json',
            })
            .jsonBody({
              email: 'test@example.com',
              password: string('password123'),
            });
        })
        .willRespondWith(200, (builder) => {
          builder
            .headers({
              'Content-Type': 'application/json',
            })
            .jsonBody({
              success: boolean(true),
              data: {
                accessToken: regex(/^eyJ[A-Za-z0-9-_]+\.[A-Za-z0-9-_]+\.[A-Za-z0-9-_]+$/, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIn0.dozjgNryP4J3jVmNHl0w5N_XgL0n3I9PlFUP0THsR8U'),
                refreshToken: regex(/^[a-f0-9-]{36}$/, '550e8400-e29b-41d4-a716-446655440000'),
                expiresIn: integer(3600),
                tokenType: string('Bearer'),
                user: {
                  id: uuid('123e4567-e89b-12d3-a456-426614174000'),
                  email: string('test@example.com'),
                  username: string('testuser'),
                  verified: boolean(true),
                  createdAt: datetime("yyyy-MM-dd'T'HH:mm:ss.SSS'Z'", '2024-01-15T10:30:00.000Z'),
                },
              },
            });
        })
        .executeTest(async (mockServer) => {
          const client = new AuthServiceClient(mockServer.url);
          const result = await client.login('test@example.com', 'password123');

          expect(result.success).toBe(true);
          expect(result.data.accessToken).toBeDefined();
          expect(result.data.user.email).toBe('test@example.com');
        });
    });

    it('should reject invalid credentials', async () => {
      await pact
        .addInteraction()
        .given('a user with email test@example.com exists')
        .uponReceiving('a request to authenticate with invalid credentials')
        .withRequest('POST', '/api/v1/auth/login', (builder) => {
          builder
            .headers({
              'Content-Type': 'application/json',
            })
            .jsonBody({
              email: 'test@example.com',
              password: string('wrongpassword'),
            });
        })
        .willRespondWith(401, (builder) => {
          builder
            .headers({
              'Content-Type': 'application/json',
            })
            .jsonBody({
              success: boolean(false),
              error: {
                code: string('INVALID_CREDENTIALS'),
                message: string('Invalid email or password'),
              },
            });
        })
        .executeTest(async (mockServer) => {
          const client = new AuthServiceClient(mockServer.url);
          
          await expect(client.login('test@example.com', 'wrongpassword'))
            .rejects.toThrow('Invalid email or password');
        });
    });
  });

  describe('Token Validation', () => {
    it('should validate a valid access token', async () => {
      const validToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIn0.dozjgNryP4J3jVmNHl0w5N_XgL0n3I9PlFUP0THsR8U';

      await pact
        .addInteraction()
        .given('a valid access token exists')
        .uponReceiving('a request to validate an access token')
        .withRequest('POST', '/api/v1/auth/validate', (builder) => {
          builder
            .headers({
              'Content-Type': 'application/json',
              'Authorization': `Bearer ${validToken}`,
            })
            .jsonBody({
              token: string(validToken),
            });
        })
        .willRespondWith(200, (builder) => {
          builder
            .headers({
              'Content-Type': 'application/json',
            })
            .jsonBody({
              valid: boolean(true),
              userId: uuid('123e4567-e89b-12d3-a456-426614174000'),
              permissions: eachLike(string('read:feed')),
              expiresAt: datetime("yyyy-MM-dd'T'HH:mm:ss.SSS'Z'", '2024-01-15T11:30:00.000Z'),
            });
        })
        .executeTest(async (mockServer) => {
          const client = new AuthServiceClient(mockServer.url);
          const result = await client.validateToken(validToken);

          expect(result.data.valid).toBe(true);
          expect(result.data.userId).toBeDefined();
          expect(result.data.permissions).toContain('read:feed');
        });
    });

    it('should reject an expired token', async () => {
      const expiredToken = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.expired';

      await pact
        .addInteraction()
        .given('an expired access token')
        .uponReceiving('a request to validate an expired token')
        .withRequest('POST', '/api/v1/auth/validate', (builder) => {
          builder
            .headers({
              'Content-Type': 'application/json',
            })
            .jsonBody({
              token: string(expiredToken),
            });
        })
        .willRespondWith(401, (builder) => {
          builder
            .headers({
              'Content-Type': 'application/json',
            })
            .jsonBody({
              valid: boolean(false),
              error: {
                code: string('TOKEN_EXPIRED'),
                message: string('Access token has expired'),
              },
            });
        })
        .executeTest(async (mockServer) => {
          const client = new AuthServiceClient(mockServer.url);
          const result = await client.validateToken(expiredToken);

          expect(result.data.valid).toBe(false);
          expect(result.error).toBe('TOKEN_EXPIRED');
        });
    });
  });

  describe('Token Refresh', () => {
    it('should refresh tokens with valid refresh token', async () => {
      const refreshToken = '550e8400-e29b-41d4-a716-446655440000';

      await pact
        .addInteraction()
        .given('a valid refresh token exists')
        .uponReceiving('a request to refresh access token')
        .withRequest('POST', '/api/v1/auth/refresh', (builder) => {
          builder
            .headers({
              'Content-Type': 'application/json',
            })
            .jsonBody({
              refreshToken: string(refreshToken),
            });
        })
        .willRespondWith(200, (builder) => {
          builder
            .headers({
              'Content-Type': 'application/json',
            })
            .jsonBody({
              success: boolean(true),
              data: {
                accessToken: regex(/^eyJ[A-Za-z0-9-_]+\.[A-Za-z0-9-_]+\.[A-Za-z0-9-_]+$/, 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIn0.newToken'),
                refreshToken: regex(/^[a-f0-9-]{36}$/, '660e8400-e29b-41d4-a716-446655440001'),
                expiresIn: integer(3600),
              },
            });
        })
        .executeTest(async (mockServer) => {
          const client = new AuthServiceClient(mockServer.url);
          const result = await client.refreshToken(refreshToken);

          expect(result.success).toBe(true);
          expect(result.data.accessToken).toBeDefined();
        });
    });
  });

  describe('User Registration', () => {
    it('should register a new user', async () => {
      await pact
        .addInteraction()
        .given('no user with email newuser@example.com exists')
        .uponReceiving('a request to register a new user')
        .withRequest('POST', '/api/v1/auth/register', (builder) => {
          builder
            .headers({
              'Content-Type': 'application/json',
            })
            .jsonBody({
              email: 'newuser@example.com',
              password: string('securePassword123!'),
              username: string('newuser'),
              displayName: string('New User'),
            });
        })
        .willRespondWith(201, (builder) => {
          builder
            .headers({
              'Content-Type': 'application/json',
            })
            .jsonBody({
              success: boolean(true),
              data: {
                id: uuid(),
                email: string('newuser@example.com'),
                username: string('newuser'),
                displayName: string('New User'),
                verified: boolean(false),
                createdAt: datetime("yyyy-MM-dd'T'HH:mm:ss.SSS'Z'", '2024-01-15T10:30:00.000Z'),
              },
              message: string('Verification email sent'),
            });
        })
        .executeTest(async (mockServer) => {
          const client = new AuthServiceClient(mockServer.url);
          const result = await client.register(
            'newuser@example.com',
            'newuser',
            'securePassword123!'
          );

          expect(result.success).toBe(true);
          expect(result.data.email).toBe('newuser@example.com');
          expect(result.data.verificationSent).toBe(false);
        });
    });

    it('should reject registration with existing email', async () => {
      await pact
        .addInteraction()
        .given('a user with email existing@example.com exists')
        .uponReceiving('a request to register with an existing email')
        .withRequest('POST', '/api/v1/auth/register', (builder) => {
          builder
            .headers({
              'Content-Type': 'application/json',
            })
            .jsonBody({
              email: 'existing@example.com',
              password: string('password123'),
              username: string('existinguser'),
            });
        })
        .willRespondWith(409, (builder) => {
          builder
            .headers({
              'Content-Type': 'application/json',
            })
            .jsonBody({
              success: boolean(false),
              error: {
                code: string('EMAIL_EXISTS'),
                message: string('A user with this email already exists'),
              },
            });
        })
        .executeTest(async (mockServer) => {
          const client = new AuthServiceClient(mockServer.url);
          
          await expect(client.register(
            'existing@example.com',
            'existinguser',
            'password123'
          )).rejects.toThrow('A user with this email already exists');
        });
    });
  });

  describe('Password Reset', () => {
    it('should initiate password reset', async () => {
      await pact
        .addInteraction()
        .given('a user with email test@example.com exists')
        .uponReceiving('a request to initiate password reset')
        .withRequest('POST', '/api/v1/auth/password/reset', (builder) => {
          builder
            .headers({
              'Content-Type': 'application/json',
            })
            .jsonBody({
              email: 'test@example.com',
            });
        })
        .willRespondWith(200, (builder) => {
          builder
            .headers({
              'Content-Type': 'application/json',
            })
            .jsonBody({
              success: boolean(true),
              message: string('Password reset email sent'),
            });
        })
        .executeTest(async (mockServer) => {
          const client = new AuthServiceClient(mockServer.url);
          const result = await client.requestPasswordReset('test@example.com');

          expect(result.success).toBe(true);
        });
    });
  });
});
