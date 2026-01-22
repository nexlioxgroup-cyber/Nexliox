export interface OAuthProvider {
  /**
   * Exchange authorization code for access token
   * @param code The authorization code received from the OAuth provider
   * @param redirectUri The redirect URI used in the initial authorization request
   * @returns The access token and related information
   */
  exchangeCodeForToken(
    code: string,
    redirectUri: string,
  ): Promise<{
    accessToken: string;
    refreshToken?: string;
    expiresIn: number;
    tokenType: string;
  }>;

  /**
   * Get user information from the OAuth provider
   * @param accessToken The access token to use for the request
   * @returns The user information from the OAuth provider
   */
  getUserInfo(accessToken: string): Promise<{
    id: string;
    email: string;
    name: string;
    firstName?: string;
    lastName?: string;
    picture?: string;
  }>;
}
