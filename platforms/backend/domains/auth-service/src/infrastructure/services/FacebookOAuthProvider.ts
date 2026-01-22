import axios from "axios";
import { OAuthProvider } from "../../application/services/OAuthProvider";

// Define response types
interface FacebookTokenResponse {
  access_token: string;
  token_type: string;
  expires_in: number;
  error?: {
    message: string;
    type: string;
    code: number;
  };
}

interface FacebookUserInfoResponse {
  id: string;
  email: string;
  name: string;
  first_name: string;
  last_name: string;
  picture?: {
    data: {
      url: string;
    };
  };
  verified: boolean;
}

export class FacebookOAuthProvider implements OAuthProvider {
  private readonly clientId: string;
  private readonly clientSecret: string;
  private readonly baseUrl = "https://graph.facebook.com/v18.0";

  constructor(clientId: string, clientSecret: string) {
    if (!clientId || !clientSecret) {
      throw new Error("Facebook OAuth client ID and secret are required");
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
      const response = await axios.get<FacebookTokenResponse>(
        `${this.baseUrl}/oauth/access_token`,
        {
          params: {
            client_id: this.clientId,
            client_secret: this.clientSecret,
            code,
            redirect_uri: redirectUri,
          },
        },
      );

      // Check for OAuth error response
      if (response.data.error) {
        throw new Error(
          `Facebook OAuth error: ${response.data.error.message} (Code: ${response.data.error.code}, Type: ${response.data.error.type})`,
        );
      }

      // Validate required fields
      if (!response.data.access_token) {
        throw new Error("Invalid token response from Facebook OAuth");
      }

      return {
        accessToken: response.data.access_token,
        expiresIn: response.data.expires_in,
        tokenType: response.data.token_type,
      };
    } catch (error: any) {
      if (error.isAxiosError) {
        if (error.response?.data?.error) {
          throw new Error(
            `Facebook OAuth error: ${error.response.data.error.message} (Code: ${error.response.data.error.code}, Type: ${error.response.data.error.type})`,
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
      const response = await axios.get<FacebookUserInfoResponse>(
        `${this.baseUrl}/me`,
        {
          params: {
            access_token: accessToken,
            fields: "id,email,name,first_name,last_name,picture,verified",
          },
        },
      );

      // Validate required fields
      if (!response.data.id || !response.data.email) {
        throw new Error("Invalid user info response from Facebook OAuth");
      }

      // Check if account is verified
      if (!response.data.verified) {
        throw new Error("Facebook account is not verified");
      }

      return {
        id: response.data.id,
        email: response.data.email,
        name: response.data.name,
        firstName: response.data.first_name,
        lastName: response.data.last_name,
        picture: response.data.picture?.data?.url,
      };
    } catch (error: any) {
      if (error.isAxiosError) {
        if (error.response?.status === 400) {
          throw new Error("Invalid or expired access token");
        }
        throw new Error(`Failed to get user info: ${error.message}`);
      }
      throw new Error(`Failed to get user info: ${error.message}`);
    }
  }
}
