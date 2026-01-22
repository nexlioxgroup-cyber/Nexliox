/**
 * JWT Security Validation Service
 * Validates JWT tokens with kid header, checks token age, and enforces security claims
 */

import crypto from 'crypto';

export interface JWTValidationResult {
  valid: boolean;
  payload?: any;
  error?: string;
}

export interface JWTSecurityConfig {
  issuer: string;
  audience: string;
  algorithms: string[];
  maxTokenAge: number; // in seconds
  requiredClaims: string[];
}

export class JWTSecurityService {
  private readonly keyStore: Map<string, crypto.KeyObject> = new Map();
  private readonly config: JWTSecurityConfig;

  constructor(config: JWTSecurityConfig) {
    this.config = config;
  }

  /**
   * Register a public key for JWT verification
   * @param kid Key ID
   * @param publicKey Public key in PEM format
   */
  registerPublicKey(kid: string, publicKey: string): void {
    try {
      const key = crypto.createPublicKey({
        key: publicKey,
        format: 'pem'
      });
      this.keyStore.set(kid, key);
    } catch (error) {
      throw new Error(`Failed to register public key ${kid}: ${error}`);
    }
  }

  /**
   * Validate a JWT token with full security checks
   * @param token JWT token string
   * @returns Validation result with payload if valid
   */
  async validateJWT(token: string): Promise<JWTValidationResult> {
    try {
      // Decode without verification to get header
      const parts = token.split('.');
      if (parts.length !== 3) {
        return { valid: false, error: 'Invalid JWT format' };
      }

      const header = JSON.parse(
        Buffer.from(parts[0], 'base64').toString('utf8')
      );

      // Verify kid header exists
      if (!header.kid) {
        return { valid: false, error: 'Missing kid in JWT header' };
      }

      // Get the corresponding public key
      const publicKey = this.keyStore.get(header.kid);
      if (!publicKey) {
        return { valid: false, error: `Unknown key ID: ${header.kid}` };
      }

      // Verify token signature and claims
      const payload = await this.verifyJWTSignature(
        token,
        publicKey,
        header.alg
      );

      // Validate required claims
      const claimsValidation = this.validateClaims(payload);
      if (!claimsValidation.valid) {
        return claimsValidation;
      }

      // Validate token age
      if (!this.validateTokenAge(payload)) {
        return { valid: false, error: 'Token is too old' };
      }

      // Validate issuer and audience
      if (payload.iss !== this.config.issuer) {
        return { valid: false, error: 'Invalid issuer' };
      }

      if (!Array.isArray(payload.aud) && payload.aud !== this.config.audience &&
          !(Array.isArray(payload.aud) && payload.aud.includes(this.config.audience))) {
        return { valid: false, error: 'Invalid audience' };
      }

      return { valid: true, payload };
    } catch (error) {
      return { valid: false, error: `JWT validation failed: ${error}` };
    }
  }

  /**
   * Verify JWT signature using the public key
   * @param token JWT token
   * @param publicKey Public key object
   * @param algorithm Signature algorithm
   * @returns Decoded payload
   */
  private async verifyJWTSignature(
    token: string,
    publicKey: crypto.KeyObject,
    algorithm: string
  ): Promise<any> {
    // Verify algorithm is allowed
    if (!this.config.algorithms.includes(algorithm)) {
      throw new Error(`Algorithm not allowed: ${algorithm}`);
    }

    const parts = token.split('.');
    const header = Buffer.from(parts[0], 'base64');
    const payload = Buffer.from(parts[1], 'base64');
    const signature = Buffer.from(parts[2], 'base64url');

    // Verify signature
    const verifier = crypto.createVerify(this.mapAlgorithmToVerify(algorithm));
    verifier.update(`${parts[0]}.${parts[1]}`);
    
    if (!verifier.verify(publicKey, signature)) {
      throw new Error('Invalid JWT signature');
    }

    return JSON.parse(payload.toString('utf8'));
  }

  /**
   * Validate required claims in JWT payload
   * @param payload JWT payload
   * @returns Validation result
   */
  private validateClaims(payload: any): JWTValidationResult {
    for (const claim of this.config.requiredClaims) {
      if (!payload[claim]) {
        return { valid: false, error: `Missing required claim: ${claim}` };
      }
    }
    return { valid: true };
  }

  /**
   * Validate token is not too old
   * @param payload JWT payload
   * @returns True if token age is within limit
   */
  private validateTokenAge(payload: any): boolean {
    if (!payload.iat) return false;

    const now = Math.floor(Date.now() / 1000);
    const age = now - payload.iat;

    return age < this.config.maxTokenAge;
  }

  /**
   * Map JWT algorithm to Node.js verify algorithm
   * @param algo JWT algorithm (e.g., 'RS256', 'ES256')
   * @returns Node.js verify algorithm name
   */
  private mapAlgorithmToVerify(algo: string): string {
    const mapping: Record<string, string> = {
      'RS256': 'SHA256',
      'RS384': 'SHA384',
      'RS512': 'SHA512',
      'ES256': 'SHA256',
      'ES384': 'SHA384',
      'ES512': 'SHA512'
    };

    const verify = mapping[algo];
    if (!verify) {
      throw new Error(`Unsupported algorithm: ${algo}`);
    }

    // Node.js uses different naming
    const algo_upper = algo.toUpperCase();
    if (algo_upper.startsWith('RS')) {
      return `RSA-${verify}`;
    } else if (algo_upper.startsWith('ES')) {
      return `ECDSA-${verify}`;
    }

    throw new Error(`Unsupported algorithm: ${algo}`);
  }
}

export const createJWTSecurityService = (config: JWTSecurityConfig) =>
  new JWTSecurityService(config);
