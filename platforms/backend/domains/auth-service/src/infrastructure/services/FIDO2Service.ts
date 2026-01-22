import { Injectable } from '@nestjs/common';
import * as webauthn from '@simplewebauthn/server';
import { Buffer } from 'buffer';
import { UserRepository } from '../../domain/repositories/UserRepository';
import { TwoFactorAuthRepository } from '../../domain/repositories/TwoFactorAuthRepository';
import { AuthSessionRepository } from '../../domain/repositories/AuthSessionRepository';
import { DeviceContact } from '../../domain/models/DeviceContact';

@Injectable()
export class FIDO2Service {
  constructor(
    private userRepository: UserRepository,
    private twoFactorAuthRepository: TwoFactorAuthRepository,
    private authSessionRepository: AuthSessionRepository,
  ) {}

  /**
   * Begin registration of a new authenticator
   */
  async generateRegistrationOptions(userId: string, username: string, displayName: string) {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new Error('User not found');
    }

    // Get existing authenticators for the user
    const existingAuthenticators = await this.getAuthenticatorsForUser(userId);

    const registrationOptions = await webauthn.generateRegistrationOptions({
      rpName: 'Nexliox',
      rpID: process.env.RP_ID || 'localhost', // Should match your domain
      userID: Buffer.from(userId, 'utf8'),
      userName: username,
      userDisplayName: displayName,
      attestationType: 'none',
      authenticatorSelection: {
        residentKey: 'preferred',
        userVerification: 'preferred',
      },
      excludeCredentials: existingAuthenticators.map(authenticator => ({
        id: authenticator.credentialID,
        type: 'public-key',
      })),
      timeout: 60000,
    });

    // Store challenge in user session or database for later verification
    // In a real implementation, you'd store this temporarily with TTL
    return registrationOptions;
  }

  /**
   * Verify registration response from authenticator
   */
  async verifyRegistrationResponse(
    userId: string,
    response: any,
    expectedChallenge: string,
  ) {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new Error('User not found');
    }

    // Get existing authenticators for the user
    const existingAuthenticators = await this.getAuthenticatorsForUser(userId);

    let verification;
    try {
      verification = await webauthn.verifyRegistrationResponse({
        response,
        expectedChallenge,
        expectedOrigin: process.env.WEBSITE_URL || 'http://localhost:3000',
        expectedRPID: process.env.RP_ID || 'localhost',
        requireUserVerification: false,
      });
    } catch (error: any) {
      throw new Error(`Registration verification failed: ${error.message}`);
    }

    if (!verification.verified) {
      throw new Error('Registration verification failed');
    }

    // Store the new credential
    const { credential } = verification.registrationInfo;
    const newAuthenticator = {
      id: credential.id,
      credentialPublicKey: Buffer.from(credential.publicKey),
      credentialID: credential.id,
      counter: credential.counter,
      userHandle: userId,
      transports: response.transports || [],
      createdAt: new Date(),
      lastUsedAt: new Date(),
      deviceInfo: response.clientExtensionResults?.deviceInfo || {},
    };

    // Store the authenticator in the two-factor auth repository
    const existingTwoFactorAuth = await this.twoFactorAuthRepository.findByUserId(userId);
    
    if (existingTwoFactorAuth) {
      // Update existing record to include FIDO2 method
      await this.twoFactorAuthRepository.updateTwoFactorAuth(existingTwoFactorAuth.id, {
        method: 'fido2',
        secret: Buffer.from(credential.publicKey).toString('base64url'),
        isEnabled: true,
        updatedAt: new Date(),
      });
    } else {
      // Create new FIDO2 auth record
      await this.twoFactorAuthRepository.createTwoFactorAuth({
        userId,
        method: 'fido2',
        secret: Buffer.from(credential.publicKey).toString('base64url'),
        backupCodes: [],
        isEnabled: true,
      });
    }

    return {
      verified: true,
      authenticator: newAuthenticator,
    };
  }

  /**
   * Begin authentication with an existing authenticator
   */
  async generateAuthenticationOptions(
    userId: string,
    allowCredentials?: string[],
  ) {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new Error('User not found');
    }

    // Get existing authenticators for the user
    const existingAuthenticators = await this.getAuthenticatorsForUser(userId);

    const authenticationOptions = await webauthn.generateAuthenticationOptions({
      rpID: process.env.RP_ID || 'localhost',
      allowCredentials: allowCredentials
        ? existingAuthenticators
            .filter(authenticator => allowCredentials.includes(authenticator.id))
            .map(authenticator => ({
              id: authenticator.credentialID,
              type: 'public-key',
            }))
        : undefined,
      userVerification: 'preferred',
      timeout: 60000,
    });

    // Store challenge in user session or database for later verification
    // In a real implementation, you'd store this temporarily with TTL
    return authenticationOptions;
  }

  /**
   * Verify authentication response from authenticator
   */
  async verifyAuthenticationResponse(
    userId: string,
    response: any,
    expectedChallenge: string,
  ) {
    const user = await this.userRepository.findById(userId);
    if (!user) {
      throw new Error('User not found');
    }

    // Get existing authenticators for the user
    const existingAuthenticators = await this.getAuthenticatorsForUser(userId);

    // Find the authenticator that was used
    const authenticator = existingAuthenticators.find(
      auth => Buffer.from(auth.credentialID).toString('base64url') === response.id
    );

    if (!authenticator) {
      throw new Error('Authenticator not found');
    }

    let verification;
    try {
      verification = await webauthn.verifyAuthenticationResponse({
        response,
        expectedChallenge,
        expectedOrigin: process.env.WEBSITE_URL || 'http://localhost:3000',
        expectedRPID: process.env.RP_ID || 'localhost',
        credential: {
          id: Buffer.from(authenticator.credentialID).toString('base64url'),
          publicKey: authenticator.credentialPublicKey,
          counter: authenticator.counter,
        },
        requireUserVerification: false,
      });
      
      // Update the authenticator counter after successful verification
      // This should be handled separately after verification
      if (verification.verified) {
        // Update the stored authenticator counter
        authenticator.counter = verification.authenticationInfo.newCounter;
      }
    } catch (error: any) {
      throw new Error(`Authentication verification failed: ${error.message}`);
    }

    if (!verification.verified) {
      throw new Error('Authentication verification failed');
    }

    // Update authenticator counter
    // In a real implementation, you'd update the stored authenticator data
    const updatedCounter = verification.authenticationInfo.newCounter;

    // Update last used timestamp in the two-factor auth record
    const existingTwoFactorAuth = await this.twoFactorAuthRepository.findByUserId(userId);
    if (existingTwoFactorAuth) {
      await this.twoFactorAuthRepository.updateTwoFactorAuth(existingTwoFactorAuth.id, {
        lastUsedAt: new Date(),
        updatedAt: new Date(),
      });
    }

    return {
      verified: true,
      updatedCounter,
    };
  }

  // Define a type for authenticator
  private async getAuthenticatorsForUser(userId: string) {
    // In a real implementation, you'd fetch authenticators from a dedicated table
    // For now, we'll return an empty array since we don't have a separate authenticator table
    // Return proper type to avoid 'never' type errors
    return [] as Array<{
      id: string;
      credentialID: string;
      credentialPublicKey: Buffer;
      counter: number;
      userHandle: string;
      transports: string[];
      createdAt: Date;
      lastUsedAt: Date;
      deviceInfo: any;
    }>;
  }

  /**
   * Remove an authenticator
   */
  async removeAuthenticator(userId: string, authenticatorId: string) {
    // In a real implementation, you'd remove the authenticator from the database
    // For now, we'll just update the two-factor auth record to disable FIDO2
    const existingTwoFactorAuth = await this.twoFactorAuthRepository.findByUserId(userId);
    if (existingTwoFactorAuth) {
      await this.twoFactorAuthRepository.updateTwoFactorAuth(existingTwoFactorAuth.id, {
        isEnabled: false,
        updatedAt: new Date(),
      });
    }
  }

  /**
   * Get all registered authenticators for a user
   */
  async getRegisteredAuthenticators(userId: string) {
    const twoFactorAuth = await this.twoFactorAuthRepository.findByUserId(userId);
    if (!twoFactorAuth) {
      return [];
    }

    return [{
      id: twoFactorAuth.id,
      method: twoFactorAuth.method,
      enabled: twoFactorAuth.isEnabled,
      createdAt: twoFactorAuth.createdAt,
      lastUsedAt: twoFactorAuth.lastUsedAt,
    }];
  }
}