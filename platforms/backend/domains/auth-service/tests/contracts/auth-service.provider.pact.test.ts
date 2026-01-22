/**
 * Auth Service - Provider Contract Test
 * 
 * Verifies that the auth-service implementation
 * matches the contracts defined by its consumers.
 */

import { Verifier, LogLevel } from '@pact-foundation/pact';
import path from 'path';
import { app } from '../../src/app';
import { prisma } from '../../src/infrastructure/database';
import { createTestUser, generateTestToken } from '../helpers/auth-test.helpers';

// Provider state handlers
const stateHandlers = {
  'a user with email test@example.com exists': async () => {
    await prisma.user.upsert({
      where: { email: 'test@example.com' },
      update: {},
      create: {
        id: '123e4567-e89b-12d3-a456-426614174000',
        email: 'test@example.com',
        username: 'testuser',
        passwordHash: '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/X4.S5',  // hashed 'password123'
        verified: true,
        createdAt: new Date('2024-01-15T10:30:00.000Z'),
      },
    });
  },

  'a valid access token exists': async () => {
    // Token will be validated by JWT middleware
    // No specific setup needed
  },

  'an expired access token': async () => {
    // Expired token handling is done by JWT library
    // No specific setup needed
  },

  'a valid refresh token exists': async () => {
    await prisma.refreshToken.upsert({
      where: { token: '550e8400-e29b-41d4-a716-446655440000' },
      update: {},
      create: {
        token: '550e8400-e29b-41d4-a716-446655440000',
        userId: '123e4567-e89b-12d3-a456-426614174000',
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
        createdAt: new Date(),
      },
    });
  },

  'no user with email newuser@example.com exists': async () => {
    await prisma.user.deleteMany({
      where: { email: 'newuser@example.com' },
    });
  },

  'a user with email existing@example.com exists': async () => {
    await prisma.user.upsert({
      where: { email: 'existing@example.com' },
      update: {},
      create: {
        id: '223e4567-e89b-12d3-a456-426614174001',
        email: 'existing@example.com',
        username: 'existinguser',
        passwordHash: '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/X4.S5',
        verified: true,
        createdAt: new Date(),
      },
    });
  },
};

describe('Auth Service Provider Contract Verification', () => {
  let server: any;
  const port = 8081;

  beforeAll(async () => {
    // Start the auth service
    server = app.listen(port);
    console.log(`Auth service started on port ${port}`);
  });

  afterAll(async () => {
    await server.close();
    await prisma.$disconnect();
  });

  it('should honor contracts from all consumers', async () => {
    const verifier = new Verifier({
      provider: 'auth-service',
      providerBaseUrl: `http://localhost:${port}`,
      
      // Pact broker (for CI/CD)
      // pactBrokerUrl: process.env.PACT_BROKER_URL,
      // pactBrokerToken: process.env.PACT_BROKER_TOKEN,
      // publishVerificationResult: process.env.CI === 'true',
      // providerVersion: process.env.GIT_COMMIT || '1.0.0',
      
      // Local pacts for development
      pactUrls: [
        path.resolve(__dirname, '../../../pacts/social-feed-service-auth-service.json'),
        path.resolve(__dirname, '../../../pacts/search-discovery-service-auth-service.json'),
        path.resolve(__dirname, '../../../pacts/payments-orchestration-service-auth-service.json'),
        path.resolve(__dirname, '../../../pacts/user-notification-service-auth-service.json'),
      ],
      
      logLevel: 'warn' as LogLevel,
      
      stateHandlers,
      
      requestFilter: (req: any) => {
        // Add any required headers for verification
        if (!req.headers['x-request-id']) {
          req.headers['x-request-id'] = 'pact-verification-request';
        }
        return req;
      },

      beforeEach: async () => {
        // Reset database state before each interaction
        await prisma.$executeRaw`TRUNCATE TABLE "RefreshToken" CASCADE`;
      },
    });

    await verifier.verifyProvider();
  });

  // Consumer-specific verification
  describe('Social Feed Service Consumer', () => {
    it('should verify contracts', async () => {
      const verifier = new Verifier({
        provider: 'auth-service',
        providerBaseUrl: `http://localhost:${port}`,
        pactUrls: [
          path.resolve(__dirname, '../../../pacts/social-feed-service-auth-service.json'),
        ],
        logLevel: 'warn' as LogLevel,
        stateHandlers,
      });

      await verifier.verifyProvider();
    });
  });

  describe('Search Discovery Service Consumer', () => {
    it('should verify contracts', async () => {
      const verifier = new Verifier({
        provider: 'auth-service',
        providerBaseUrl: `http://localhost:${port}`,
        pactUrls: [
          path.resolve(__dirname, '../../../pacts/search-discovery-service-auth-service.json'),
        ],
        logLevel: 'warn' as LogLevel,
        stateHandlers,
      });

      await verifier.verifyProvider();
    });
  });
});

// Webhook handler for Pact broker triggered verification
export async function handlePactWebhook(consumerVersionSelectors: any[]) {
  const verifier = new Verifier({
    provider: 'auth-service',
    providerBaseUrl: process.env.PROVIDER_URL || 'http://localhost:8080',
    pactBrokerUrl: process.env.PACT_BROKER_URL,
    pactBrokerToken: process.env.PACT_BROKER_TOKEN,
    consumerVersionSelectors,
    publishVerificationResult: true,
    providerVersion: process.env.GIT_COMMIT || '1.0.0',
    stateHandlers,
  });

  return verifier.verifyProvider();
}
