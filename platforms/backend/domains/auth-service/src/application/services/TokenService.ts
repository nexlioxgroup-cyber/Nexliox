export interface TokenService {
  setJwtKeys(privateKey: string, publicKey: string): Promise<void>;
  generateAccessToken(userId: string, role: string): Promise<string>;
  generateRefreshToken(userId: string): Promise<string>;
  verifyAccessToken(
    token: string,
  ): Promise<{ userId: string; role: string; iat: number; exp: number } | null>;
  verifyRefreshToken(token: string): Promise<{ userId: string; tokenId: string; iat: number; exp: number } | null>;
}