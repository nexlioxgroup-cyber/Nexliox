import crypto from 'crypto';
import { Logger } from '@nexliox/logger';

export interface WebAuthnCredential {
  id: string;
  userId: string;
  publicKey: string;
  counter: number;
  credentialId: Buffer;
  transports?: AuthenticatorTransport[];
  createdAt: Date;
  lastUsedAt?: Date;
  aaguid?: string;
  userAgent?: string;
}

export interface RegistrationOptions {
  challenge: string;
  rp: {
    name: string;
    id: string;
  };
  user: {
    id: string;
    name: string;
    displayName: string;
  };
  pubKeyCredParams: Array<{
    type: 'public-key';
    alg: number;
  }>;
  timeout: number;
  attestation: 'none' | 'indirect' | 'direct';
  authenticatorSelection?: {
    authenticatorAttachment?: 'platform' | 'cross-platform';
    requireResidentKey?: boolean;
    residentKey?: 'discouraged' | 'preferred' | 'required';
    userVerification?: 'required' | 'preferred' | 'discouraged';
  };
}

export interface AuthenticationOptions {
  challenge: string;
  timeout: number;
  rpId: string;
  allowCredentials: Array<{
    type: 'public-key';
    id: string;
    transports?: AuthenticatorTransport[];
  }>;
  userVerification?: 'required' | 'preferred' | 'discouraged';
}

export interface RegistrationResponse {
  id: string;
  rawId: string;
  response: {
    clientDataJSON: string;
    attestationObject: string;
  };
  type: 'public-key';
}

export interface AuthenticationResponse {
  id: string;
  rawId: string;
  response: {
    clientDataJSON: string;
    authenticatorData: string;
    signature: string;
    userHandle?: string;
  };
  type: 'public-key';
}

export class WebAuthnService {
  private readonly logger: Logger;
  private readonly rpName: string;
  private readonly rpId: string;
  private readonly origin: string;
  private readonly challengeTimeout = 5 * 60 * 1000; // 5 minutes

  constructor(config: { rpName: string; rpId: string; origin: string }) {
    this.logger = new Logger('WebAuthnService');
    this.rpName = config.rpName;
    this.rpId = config.rpId;
    this.origin = config.origin;
  }

  /**
   * Generate registration options for new credential creation
   */
  generateRegistrationOptions(user: {
    id: string;
    name: string;
    displayName: string;
  }): RegistrationOptions {
    const challenge = this.generateChallenge();

    return {
      challenge,
      rp: {
        name: this.rpName,
        id: this.rpId,
      },
      user: {
        id: Buffer.from(user.id).toString('base64url'),
        name: user.name,
        displayName: user.displayName,
      },
      pubKeyCredParams: [
        { type: 'public-key', alg: -7 }, // ES256
        { type: 'public-key', alg: -257 }, // RS256
        { type: 'public-key', alg: -8 }, // EdDSA
      ],
      timeout: 60000,
      attestation: 'none',
      authenticatorSelection: {
        authenticatorAttachment: 'platform',
        requireResidentKey: false,
        residentKey: 'preferred',
        userVerification: 'preferred',
      },
    };
  }

  /**
   * Verify registration response and extract credential data
   */
  async verifyRegistrationResponse(
    response: RegistrationResponse,
    expectedChallenge: string
  ): Promise<WebAuthnCredential> {
    try {
      // Decode client data JSON
      const clientDataJSON = Buffer.from(response.response.clientDataJSON, 'base64');
      const clientData = JSON.parse(clientDataJSON.toString('utf-8'));

      // Verify challenge
      if (clientData.challenge !== expectedChallenge) {
        throw new Error('Challenge mismatch');
      }

      // Verify origin
      if (clientData.origin !== this.origin) {
        throw new Error('Origin mismatch');
      }

      // Verify type
      if (clientData.type !== 'webauthn.create') {
        throw new Error('Invalid type');
      }

      // Decode attestation object
      const attestationObject = Buffer.from(
        response.response.attestationObject,
        'base64'
      );
      const attestation = this.decodeAttestationObject(attestationObject);

      // Extract credential ID and public key
      const credentialId = Buffer.from(response.rawId, 'base64url');
      const publicKey = this.extractPublicKey(attestation.authData);

      // Create credential object
      const credential: WebAuthnCredential = {
        id: response.id,
        userId: '', // Set by caller
        publicKey: publicKey.toString('base64'),
        counter: this.getSignCount(attestation.authData),
        credentialId,
        createdAt: new Date(),
        aaguid: this.extractAAGUID(attestation.authData),
      };

      this.logger.info('Registration verified successfully', {
        credentialId: credential.id,
      });

      return credential;
    } catch (error) {
      this.logger.error('Registration verification failed', { error });
      throw new Error('Failed to verify registration response');
    }
  }

  /**
   * Generate authentication options for credential assertion
   */
  generateAuthenticationOptions(
    credentials: WebAuthnCredential[]
  ): AuthenticationOptions {
    const challenge = this.generateChallenge();

    return {
      challenge,
      timeout: 60000,
      rpId: this.rpId,
      allowCredentials: credentials.map((cred) => ({
        type: 'public-key',
        id: cred.credentialId.toString('base64url'),
        transports: cred.transports,
      })),
      userVerification: 'preferred',
    };
  }

  /**
   * Verify authentication response
   */
  async verifyAuthenticationResponse(
    response: AuthenticationResponse,
    expectedChallenge: string,
    credential: WebAuthnCredential
  ): Promise<{ verified: boolean; newCounter: number }> {
    try {
      // Decode client data JSON
      const clientDataJSON = Buffer.from(response.response.clientDataJSON, 'base64');
      const clientData = JSON.parse(clientDataJSON.toString('utf-8'));

      // Verify challenge
      if (clientData.challenge !== expectedChallenge) {
        throw new Error('Challenge mismatch');
      }

      // Verify origin
      if (clientData.origin !== this.origin) {
        throw new Error('Origin mismatch');
      }

      // Verify type
      if (clientData.type !== 'webauthn.get') {
        throw new Error('Invalid type');
      }

      // Decode authenticator data
      const authenticatorData = Buffer.from(
        response.response.authenticatorData,
        'base64'
      );

      // Get signature
      const signature = Buffer.from(response.response.signature, 'base64');

      // Verify signature
      const clientDataHash = crypto
        .createHash('sha256')
        .update(clientDataJSON)
        .digest();

      const signedData = Buffer.concat([authenticatorData, clientDataHash]);

      const publicKey = crypto.createPublicKey({
        key: Buffer.from(credential.publicKey, 'base64'),
        format: 'der',
        type: 'spki',
      });

      const verified = crypto.verify(
        'sha256',
        signedData,
        publicKey,
        signature
      );

      if (!verified) {
        throw new Error('Signature verification failed');
      }

      // Verify counter (replay protection)
      const newCounter = this.getSignCount(authenticatorData);
      if (newCounter <= credential.counter) {
        throw new Error('Counter decreased - possible replay attack');
      }

      this.logger.info('Authentication verified successfully', {
        credentialId: credential.id,
      });

      return { verified: true, newCounter };
    } catch (error) {
      this.logger.error('Authentication verification failed', { error });
      return { verified: false, newCounter: credential.counter };
    }
  }

  /**
   * Generate random challenge
   */
  private generateChallenge(): string {
    return crypto.randomBytes(32).toString('base64url');
  }

  /**
   * Decode CBOR attestation object
   * Note: This is a simplified version. In production, use a proper CBOR library
   */
  private decodeAttestationObject(buffer: Buffer): {
    fmt: string;
    authData: Buffer;
    attStmt: any;
  } {
    // This is a placeholder. In production, use a CBOR library like 'cbor'
    // For now, return mock structure
    return {
      fmt: 'none',
      authData: buffer.slice(0, 37), // Mock auth data
      attStmt: {},
    };
  }

  /**
   * Extract public key from authenticator data
   */
  private extractPublicKey(authData: Buffer): Buffer {
    // This is a simplified extraction
    // In production, properly parse the COSE key from authenticator data
    return authData.slice(55); // Mock extraction
  }

  /**
   * Extract signature counter from authenticator data
   */
  private getSignCount(authData: Buffer): number {
    return authData.readUInt32BE(33);
  }

  /**
   * Extract AAGUID from authenticator data
   */
  private extractAAGUID(authData: Buffer): string {
    return authData.slice(37, 53).toString('hex');
  }

  /**
   * Validate if platform supports WebAuthn
   */
  validatePlatformSupport(userAgent: string): boolean {
    // Check for modern browsers that support WebAuthn
    const supportedBrowsers = [
      /Chrome\/\d{2,}/,
      /Firefox\/\d{2,}/,
      /Safari\/\d{2,}/,
      /Edge\/\d{2,}/,
    ];

    return supportedBrowsers.some((regex) => regex.test(userAgent));
  }
}

export default WebAuthnService;
