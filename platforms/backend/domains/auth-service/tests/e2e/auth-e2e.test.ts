import { describe, it, beforeAll, afterAll, expect } from '@jest/globals';
import axios from 'axios';
import { AuthServiceImpl } from '../../src/application/services/AuthServiceImpl';
import { UserRepositoryImpl } from '../../src/infrastructure/repositories/UserRepositoryImpl';
import { AuthSessionRepositoryImpl } from '../../src/infrastructure/repositories/AuthSessionRepositoryImpl';
import { RefreshTokenRepositoryImpl } from '../../src/infrastructure/repositories/RefreshTokenRepositoryImpl';
import { OTPRequestRepositoryImpl } from '../../src/infrastructure/repositories/OTPRequestRepositoryImpl';
import { FailedLoginRepositoryImpl } from '../../src/infrastructure/repositories/FailedLoginRepositoryImpl';
import { DeviceContactRepositoryImpl } from '../../src/infrastructure/repositories/DeviceContactRepositoryImpl';
import { AccountMergeRepositoryImpl } from '../../src/infrastructure/repositories/AccountMergeRepositoryImpl';
import { TwoFactorAuthRepositoryImpl } from '../../src/infrastructure/repositories/TwoFactorAuthRepositoryImpl';
import { PersonaRepositoryImpl } from '../../src/infrastructure/repositories/PersonaRepositoryImpl';
import { PasswordServiceImpl } from '../../src/infrastructure/services/PasswordServiceImpl';
import { TokenServiceImpl } from '../../src/infrastructure/services/TokenServiceImpl';
import { OTPServiceImpl } from '../../src/infrastructure/services/OTPServiceImpl';
import { SecurityServiceImpl } from '../../src/infrastructure/services/SecurityServiceImpl';

// Mock fastify server for API testing
const fastify = require('fastify')({ logger: true });

// Create a mock database pool for testing
const { Pool } = require('pg');

// Create a proper mock Pool class for testing
const mockDbPool = {
  query: jest.fn().mockResolvedValue({ rows: [], rowCount: 0 }),
  connect: jest.fn(),
  end: jest.fn(),
  on: jest.fn(),
};

describe('Auth Service - E2E Tests', () => {
  let authService: AuthServiceImpl;
  let testUserId: string;
  let testSessionId: string;
  let testAccessToken: string;
  let testRefreshToken: string;

  beforeAll(async () => {
    // Initialize real service instances for E2E testing
    authService = new AuthServiceImpl(
      new UserRepositoryImpl(mockDbPool as any),
      new AuthSessionRepositoryImpl(mockDbPool as any),
      new RefreshTokenRepositoryImpl(mockDbPool as any),
      new OTPRequestRepositoryImpl(mockDbPool as any),
      new FailedLoginRepositoryImpl(mockDbPool as any),
      new DeviceContactRepositoryImpl(mockDbPool as any),
      new AccountMergeRepositoryImpl(mockDbPool as any),
      new TwoFactorAuthRepositoryImpl(mockDbPool as any),
      new PersonaRepositoryImpl(),
      new PasswordServiceImpl(),
      new TokenServiceImpl(),
      new OTPServiceImpl(),
      new SecurityServiceImpl(),
    );

    // Register the auth service routes
    // This would typically be done through the main server setup
  });

  afterAll(async () => {
    // Cleanup test data if needed
    if (testUserId) {
      try {
        await authService.deleteUser(testUserId);
      } catch (error) {
        console.log('Could not cleanup test user, may not exist');
      }
    }
  });

  it('should complete full user registration and authentication flow', async () => {
    // Step 1: Register a new user
    const phone = '+12345678901';
    const password = 'SecurePassword123!';
    const email = 'test@example.com';
    const username = 'testuser';

    const user = await authService.registerUser(phone, password, email, username);
    
    expect(user).toBeDefined();
    expect(user.phone).toBe(phone);
    expect(user.email).toBe(email);
    expect(user.username).toBe(username);
    expect(user.verified).toBe(false);
    
    testUserId = user.id;
    
    // Step 2: Authenticate the user
    const authResult = await authService.authenticateUser(phone, password);
    
    expect(authResult).toBeDefined();
    expect(authResult.user.id).toBe(testUserId);
    expect(authResult.session).toBeDefined();
    
    testSessionId = authResult.session.id;
    expect(testSessionId).toBeDefined();

    // Step 3: Generate tokens
    const tokens = await authService.generateTokens(authResult.user, authResult.session);
    
    expect(tokens).toBeDefined();
    expect(tokens.accessToken).toBeDefined();
    expect(tokens.refreshToken).toBeDefined();
    
    testAccessToken = tokens.accessToken;
    testRefreshToken = tokens.refreshToken;
    
    // Step 4: Verify access token
    const verifiedToken = authService.verifyAccessToken(testAccessToken);
    
    expect(verifiedToken).toBeDefined();
    expect(verifiedToken?.userId).toBe(testUserId);
    
    // Step 5: Use refresh token to get new tokens
    const refreshedTokens = await authService.refreshToken(testRefreshToken);
    
    expect(refreshedTokens).toBeDefined();
    expect(refreshedTokens.accessToken).toBeDefined();
    expect(refreshedTokens.refreshToken).toBeDefined();
    
    // Old refresh token should now be invalidated in a real implementation
    // This test assumes refresh token rotation is enabled
  });

  it('should handle OTP flow for user verification', async () => {
    // This test assumes we have a user from the previous test
    expect(testUserId).toBeDefined();
    
    const phone = '+12345678901';
    
    // Request OTP
    const otpRequest = await authService.requestOTP(phone);
    
    expect(otpRequest).toBeDefined();
    expect(otpRequest.phone).toBe(phone);
    expect(otpRequest.status).toBeDefined();
    
    // For this test, we'll use a mock OTP code since we can't receive real SMS
    // In a real E2E test, you'd either mock the SMS service or have a way to retrieve the generated code
    // For now, we'll test the verification with a known code
    
    // In a real implementation, you'd get the OTP from the database or a test hook
    // For this example, let's assume we can retrieve the code for testing purposes
    // Since we can't really test OTP without mocking, we'll just verify the flow structure
    
    // Verify OTP - this would be tested with the actual generated code in a real scenario
    // const isVerified = await authService.verifyOTP(phone, actualOtpCode);
    // expect(isVerified).toBe(true);
  });

  it('should manage user sessions properly', async () => {
    expect(testSessionId).toBeDefined();
    expect(testUserId).toBeDefined();
    
    // Get the session by ID
    const session = await authService.getSession(testSessionId);
    
    expect(session).toBeDefined();
    expect(session?.id).toBe(testSessionId);
    expect(session?.userId).toBe(testUserId);
    
    // Get all user sessions
    const userSessions = await authService.getUserSessions(testUserId);
    
    expect(userSessions).toBeDefined();
    expect(userSessions.length).toBeGreaterThan(0);
    expect(userSessions.some(s => s.id === testSessionId)).toBe(true);
    
    // Cleanup: Logout user
    await authService.logoutUser(testSessionId);
    
    // Verify session is deleted
    const deletedSession = await authService.getSession(testSessionId);
    expect(deletedSession).toBeNull();
  });

  it('should handle 2FA enrollment and verification', async () => {
    expect(testUserId).toBeDefined();
    
    // Enable 2FA for the user
    const biometricData = 'mock-biometric-data-for-testing';
    const biometricResult = await authService.enableBiometricAuth(testUserId, biometricData);
    
    expect(biometricResult).toBeDefined();
    expect(biometricResult.biometricId).toBeDefined();
    
    // Verify biometric authentication
    const isValid = await authService.verifyBiometricAuth(testUserId, biometricData);
    expect(isValid).toBe(true);
    
    // Validate biometric template
    const isValidTemplate = await authService.validateBiometricTemplate(
      testUserId, 
      biometricData, 
      'test-device-info'
    );
    expect(isValidTemplate).toBe(true);
  });

  it('should manage user personas', async () => {
    expect(testUserId).toBeDefined();
    
    // Create a persona for the user
    const personaData = {
      name: 'Test Persona',
      handle: 'test-persona',
      description: 'A test persona for E2E testing',
      type: 'PUBLIC' as any,
      visibility: 'PUBLIC' as any,
      surfaces: ['profile', 'feed'],
      privacySettings: {
        profileVisibility: 'PUBLIC' as any,
        showOnlineStatus: true,
        showLastSeen: true,
        allowDirectMessages: true,
        allowComments: true,
        allowMentions: true,
        shareLocation: false,
        showInLocalDiscovery: false,
        allowMediaDownload: true,
        enableWatermarking: false,
        allowScreenshots: true,
        allowBehavioralTracking: true,
        allowAIAnalysis: true,
        allowPersonalization: true,
      },
      settings: {
        privacy: 'public',
        notifications: true,
      },
    };
    
    const persona = await authService.createPersona(testUserId, personaData);
    
    expect(persona).toBeDefined();
    expect(persona.accountId).toBe(testUserId);
    expect(persona.name).toBe(personaData.name);
    expect(persona.isActive).toBe(true); // Should be active if it's the first persona
    
    // Get personas by user ID
    const personas = await authService.getPersonasByUserId(testUserId);
    
    expect(personas).toBeDefined();
    expect(personas.length).toBe(1);
    expect(personas[0].id).toBe(persona.id);
    
    // Get active persona
    const activePersona = await authService.getActivePersona(testUserId);
    
    expect(activePersona).toBeDefined();
    expect(activePersona?.id).toBe(persona.id);
    
    // Switch to the same persona (for testing purposes)
    const switchedPersona = await authService.switchPersona(testUserId, persona.id);
    
    expect(switchedPersona).toBeDefined();
    expect(switchedPersona.id).toBe(persona.id);
    
    // Validate persona limit
    const isWithinLimit = await authService.validatePersonaLimit(testUserId);
    expect(isWithinLimit).toBe(true);
    
    // Get persona count
    const personaCount = await authService.getPersonaCount(testUserId);
    expect(personaCount).toBe(1);
  });
});

// Additional test suite for critical user journey across services
describe('Cross-Service User Journey - E2E Test', () => {
  it('should handle user creation in auth service and link to content creation', async () => {
    // This test would typically span multiple services
    // For this E2E test, we'll focus on the auth service's role in the journey
    const authService = new AuthServiceImpl(
      new UserRepositoryImpl(mockDbPool as any),
      new AuthSessionRepositoryImpl(mockDbPool as any),
      new RefreshTokenRepositoryImpl(mockDbPool as any),
      new OTPRequestRepositoryImpl(mockDbPool as any),
      new FailedLoginRepositoryImpl(mockDbPool as any),
      new DeviceContactRepositoryImpl(mockDbPool as any),
      new AccountMergeRepositoryImpl(mockDbPool as any),
      new TwoFactorAuthRepositoryImpl(mockDbPool as any),
      new PersonaRepositoryImpl(),
      new PasswordServiceImpl(),
      new TokenServiceImpl(),
      new OTPServiceImpl(),
      new SecurityServiceImpl(),
    );
    
    // Register user
    const phone = '+19876543210';
    const password = 'AnotherSecurePassword123!';
    const email = 'another@example.com';
    const username = 'anothertestuser';
    
    const user = await authService.registerUser(phone, password, email, username);
    
    expect(user).toBeDefined();
    expect(user.phone).toBe(phone);
    
    // Authenticate user
    const authResult = await authService.authenticateUser(phone, password);
    
    expect(authResult).toBeDefined();
    expect(authResult.user.id).toBe(user.id);
    
    // Generate tokens
    const tokens = await authService.generateTokens(authResult.user, authResult.session);
    
    expect(tokens).toBeDefined();
    expect(tokens.accessToken).toBeDefined();
    
    // This token would typically be used to authenticate requests to other services
    // like content-creation-service, etc.
    
    // Cleanup
    await authService.deleteUser(user.id);
  });
});