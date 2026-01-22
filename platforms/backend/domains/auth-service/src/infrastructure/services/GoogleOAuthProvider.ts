import axios from "axios";
import { OAuthProvider } from "../../application/services/OAuthProvider";

// Define response types
interface GoogleTokenResponse {
  access_token: string;
  refresh_token?: string;
  expires_in: number;
  token_type: string;
  error?: string;
  error_description?: string;
}

interface GoogleUserInfoResponse {
  id: string;
  email: string;
  name: string;
  given_name: string;
  family_name: string;
  picture: string;
  verified_email: boolean;
}

export class GoogleOAuthProvider implements OAuthProvider {
  private readonly clientId: string;
  private readonly clientSecret: string;
  private readonly baseUrl = "https://oauth2.googleapis.com";
  private readonly userInfoUrl =
    "https://www.googleapis.com/oauth2/v2/userinfo";

  constructor(clientId: string, clientSecret: string) {
    if (!clientId || !clientSecret) {
      throw new Error("Google OAuth client ID and secret are required");
    }
    this.clientId = clientId;
    this.clientSecret = clientSecret;
  }

  async exchangeCodeForToken(
    code: string,
    redirectUri: string,
  ): Promise<{
    accessToken: string;
    refreshToken?: string;
    expiresIn: number;
    tokenType: string;
  }> {
    // Validate inputs
    if (!code || typeof code !== "string" || code.trim().length === 0) {
      throw new Error(
        "Authorization code is required and must be a non-empty string",
      );
    }

    if (
      !redirectUri ||
      typeof redirectUri !== "string" ||
      redirectUri.trim().length === 0
    ) {
      throw new Error(
        "Redirect URI is required and must be a non-empty string",
      );
    }

    try {
      const response = await axios.post<GoogleTokenResponse>(
        `${this.baseUrl}/token`,
        new URLSearchParams({
          client_id: this.clientId,
          client_secret: this.clientSecret,
          code,
          grant_type: "authorization_code",
          redirect_uri: redirectUri,
        }),
        {
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
          },
        },
      );

      // Check for OAuth error response
      if (response.data.error) {
        throw new Error(
          `Google OAuth error: ${response.data.error} - ${response.data.error_description || "Unknown error"}`,
        );
      }

      // Validate required fields
      if (!response.data.access_token) {
        throw new Error("Invalid token response from Google OAuth");
      }

      return {
        accessToken: response.data.access_token,
        refreshToken: response.data.refresh_token,
        expiresIn: response.data.expires_in,
        tokenType: response.data.token_type,
      };
    } catch (error: any) {
      if (error.isAxiosError) {
        if (error.response?.data?.error) {
          throw new Error(
            `Google OAuth error: ${error.response.data.error} - ${error.response.data.error_description || error.message}`,
          );
        }
        throw new Error(`Failed to exchange code for token: ${error.message}`);
      }
      throw new Error(`Failed to exchange code for token: ${error.message}`);
    }
  }

  async getUserInfo(accessToken: string): Promise<{
    id: string;
    email: string;
    name: string;
    firstName?: string;
    lastName?: string;
    picture?: string;
  }> {
    // Validate input
    if (
      !accessToken ||
      typeof accessToken !== "string" ||
      accessToken.trim().length === 0
    ) {
      throw new Error(
        "Access token is required and must be a non-empty string",
      );
    }

    try {
      const response = await axios.get<GoogleUserInfoResponse>(
        this.userInfoUrl,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        },
      );

      // Validate required fields
      if (!response.data.id || !response.data.email) {
        throw new Error("Invalid user info response from Google OAuth");
      }

      // Check if email is verified
      if (!response.data.verified_email) {
        throw new Error("Google account email is not verified");
      }

      return {
        id: response.data.id,
        email: response.data.email,
        name: response.data.name,
        firstName: response.data.given_name,
        lastName: response.data.family_name,
        picture: response.data.picture,
      };
    } catch (error: any) {
      if (error.isAxiosError) {
        if (error.response?.status === 401) {
          throw new Error("Invalid or expired access token");
        }
        throw new Error(`Failed to get user info: ${error.message}`);
      }
      throw new Error(`Failed to get user info: ${error.message}`);
    }
  }
}
