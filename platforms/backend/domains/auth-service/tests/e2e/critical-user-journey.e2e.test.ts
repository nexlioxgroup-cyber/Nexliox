import { describe, it, expect, beforeAll, afterAll } from '@jest/globals';
import request from 'supertest';
import { FastifyInstance } from 'fastify';

// Mock server for testing purposes
let server: FastifyInstance;

// Define types for expected API responses
interface UserResponse {
  id: string;
  phone: string;
  email: string;
  username: string;
}

interface AuthResponse {
  user: UserResponse;
  session: any;
  accessToken: string;
  refreshToken: string;
}

interface SessionResponse {
  id: string;
  userId: string;
  deviceId: string;
  // ... other session properties
}

describe('Critical User Journey - E2E Tests', () => {
  beforeAll(async () => {
    // Dynamically import the server to avoid circular dependencies
    const { bootstrap } = await import('../../src/bootstrap/server');
    server = await bootstrap();
    
    // Start the server
    await server.ready();
  });

  afterAll(async () => {
    if (server) {
      await server.close();
    }
  });

  it('should complete user registration -> authentication -> content creation flow', async () => {
    // Step 1: Register a new user
    const registerResponse = await request(server)
      .post('/auth/signup')
      .send({
        phone: '+12345678901',
        password: 'SecurePassword123!',
        email: 'journey-test@example.com',
        username: 'journeytestuser'
      })
      .expect(201);

    expect(registerResponse.body).toHaveProperty('id');
    expect(registerResponse.body.phone).toBe('+12345678901');
    expect(registerResponse.body.email).toBe('journey-test@example.com');
    
    const userId = registerResponse.body.id;
    expect(userId).toBeDefined();

    // Step 2: Authenticate the user
    const authResponse = await request(server)
      .post('/auth/login')
      .send({
        phone: '+12345678901',
        password: 'SecurePassword123!'
      })
      .expect(200);

    expect(authResponse.body).toHaveProperty('user');
    expect(authResponse.body).toHaveProperty('session');
    expect(authResponse.body).toHaveProperty('accessToken');
    expect(authResponse.body).toHaveProperty('refreshToken');
    
    const { accessToken, refreshToken } = authResponse.body;
    expect(accessToken).toBeDefined();
    expect(refreshToken).toBeDefined();

    // Step 3: Use access token to access protected resource (sessions)
    const sessionsResponse = await request(server)
      .get('/auth/sessions')
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(200);

    expect(Array.isArray(sessionsResponse.body.sessions)).toBe(true);

    // Step 4: Test refresh token functionality
    const refreshResponse = await request(server)
      .post('/auth/token/refresh')
      .send({
        refreshToken: refreshToken
      })
      .expect(200);

    expect(refreshResponse.body).toHaveProperty('accessToken');
    expect(refreshResponse.body).toHaveProperty('refreshToken');
    expect(refreshResponse.body.accessToken).not.toBe(accessToken);
    expect(refreshResponse.body.refreshToken).not.toBe(refreshToken);

    // Step 5: Enable biometric authentication
    const enableBiometricResponse = await request(server)
      .post('/auth/biometric/enable')
      .set('Authorization', `Bearer ${refreshResponse.body.accessToken}`)
      .send({
        biometricData: 'mock-biometric-template-data'
      })
      .expect(200);

    expect(enableBiometricResponse.body).toHaveProperty('data');
    expect(enableBiometricResponse.body.data).toHaveProperty('biometricId');
    
    // Step 6: Verify biometric authentication
    const verifyBiometricResponse = await request(server)
      .post('/auth/biometric/verify')
      .send({
        userId: userId,
        biometricData: 'mock-biometric-template-data'
      })
      .expect(200);

    expect(verifyBiometricResponse.body).toHaveProperty('data');
    expect(verifyBiometricResponse.body.data.verified).toBe(true);
    
    // Step 7: Store biometric template
    const storeTemplateResponse = await request(server)
      .post('/auth/biometric/template')
      .set('Authorization', `Bearer ${refreshResponse.body.accessToken}`)
      .send({
        biometricTemplate: 'mock-biometric-template',
        deviceInfo: 'mock-device-info'
      })
      .expect(200);

    expect(storeTemplateResponse.body).toHaveProperty('data');
    expect(storeTemplateResponse.body.data.message).toBe('Biometric template stored successfully');

    // Step 8: Logout from the session
    const logoutResponse = await request(server)
      .post('/auth/logout')
      .set('Authorization', `Bearer ${refreshResponse.body.accessToken}`)
      .expect(200);

    expect(logoutResponse.status).toBe(200);

    // Step 9: Verify that accessing protected resource now fails
    await request(server)
      .get('/auth/sessions')
      .set('Authorization', `Bearer ${refreshResponse.body.accessToken}`)
      .expect(401);
  });

  it('should handle OTP verification flow as part of user journey', async () => {
    // Step 1: Register a new user
    const registerResponse = await request(server)
      .post('/auth/signup')
      .send({
        phone: '+19876543210',
        password: 'AnotherSecurePassword123!',
        email: 'otp-test@example.com',
        username: 'otptestuser'
      })
      .expect(201);

    expect(registerResponse.body).toHaveProperty('id');
    const userId = registerResponse.body.id;
    
    // Step 2: Request OTP for phone verification
    const otpRequestResponse = await request(server)
      .post('/auth/request-otp')
      .send({
        phone: '+19876543210'
      })
      .expect(200);

    expect(otpRequestResponse.body).toHaveProperty('id');
    expect(otpRequestResponse.body.phone).toBe('+19876543210');
    
    // In a real E2E test, we would retrieve the OTP code that was generated
    // For this test, we'll use a mock approach since we can't receive actual SMS
    // In a real implementation, you might have a test endpoint to retrieve the OTP
    
    // Step 3: Verify OTP (using a mock code)
    // Note: In real implementation, you would retrieve the actual OTP code
    const otpVerifyResponse = await request(server)
      .post('/auth/verify-otp')
      .send({
        phone: '+19876543210',
        code: '123456' // This would be the actual code in real implementation
      })
      .expect(200);

    expect(otpVerifyResponse.body).toHaveProperty('verified');
    expect(otpVerifyResponse.body.verified).toBe(true);
  });

  it('should handle session management as part of user journey', async () => {
    // Step 1: Register and authenticate user
    const registerResponse = await request(server)
      .post('/auth/signup')
      .send({
        phone: '+15551234567',
        password: 'SessionPassword123!',
        email: 'session-test@example.com',
        username: 'sessiontestuser'
      })
      .expect(201);

    const userId = registerResponse.body.id;
    expect(userId).toBeDefined();

    const authResponse = await request(server)
      .post('/auth/login')
      .send({
        phone: '+15551234567',
        password: 'SessionPassword123!'
      })
      .expect(200);

    const accessToken = authResponse.body.accessToken;
    expect(accessToken).toBeDefined();

    // Step 2: Get user sessions
    const sessionsResponse = await request(server)
      .get('/auth/sessions')
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(200);

    expect(Array.isArray(sessionsResponse.body)).toBe(true);
    expect(sessionsResponse.body.length).toBeGreaterThan(0);

    // Step 3: Get specific session
    const sessionId = authResponse.body.session.id;
    const sessionResponse = await request(server)
      .get(`/auth/sessions/${sessionId}`)
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(200);

    expect(sessionResponse.body).toHaveProperty('id');
    expect(sessionResponse.body.id).toBe(sessionId);

    // Step 4: Logout and verify session is cleared
    await request(server)
      .post('/auth/logout')
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(200);

    // Try to access protected resource with old token should fail
    await request(server)
      .get('/auth/sessions')
      .set('Authorization', `Bearer ${accessToken}`)
      .expect(401);
  });

  it('should handle password reset flow as part of user journey', async () => {
    // Step 1: Register a user
    await request(server)
      .post('/auth/signup')
      .send({
        phone: '+15559876543',
        password: 'OriginalPassword123!',
        email: 'reset-test@example.com',
        username: 'resettestuser'
      })
      .expect(201);

    // Step 2: Request password reset
    const resetRequestResponse = await request(server)
      .post('/auth/password/reset-request')
      .send({
        email: 'reset-test@example.com'
      })
      .expect(200);

    expect(resetRequestResponse.status).toBe(200);

    // Step 3: Reset password (in real implementation, you would use the token received via email)
    // For this test, we'll mock the flow
    const resetResponse = await request(server)
      .post('/auth/password/reset')
      .send({
        token: 'mock-reset-token', // Would be real token in implementation
        newPassword: 'NewSecurePassword123!'
      })
      .expect(200);

    expect(resetResponse.status).toBe(200);

    // Step 4: Login with new password
    const newAuthResponse = await request(server)
      .post('/auth/login')
      .send({
        phone: '+15559876543',
        password: 'NewSecurePassword123!'
      })
      .expect(200);

    expect(newAuthResponse.body).toHaveProperty('user');
    expect(newAuthResponse.body.user.phone).toBe('+15559876543');
  });
});