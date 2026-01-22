import axios from "axios";
import { OAuthProvider } from "../../application/services/OAuthProvider";

// Define response types
interface LinkedInTokenResponse {
  access_token: string;
  expires_in: number;
  scope: string;
  token_type: string;
  error?: string;
  error_description?: string;
}

interface LinkedInUserInfoResponse {
  id: string;
  firstName: {
    localized: {
      en_US: string;
    };
    preferredLocale: {
      country: string;
      language: string;
    };
  };
  lastName: {
    localized: {
      en_US: string;
    };
    preferredLocale: {
      country: string;
      language: string;
    };
  };
  profilePicture?: any;
  emailAddress: string;
}

export class LinkedInOAuthProvider implements OAuthProvider {
  private readonly clientId: string;
  private readonly clientSecret: string;
  private readonly baseUrl = "https://www.linkedin.com/oauth/v2";
  private readonly userInfoUrl = "https://api.linkedin.com/v2/me";
  private readonly emailUrl = "https://api.linkedin.com/v2/emailAddress";

  constructor(clientId: string, clientSecret: string) {
    if (!clientId || !clientSecret) {
      throw new Error("LinkedIn OAuth client ID and secret are required");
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
      const response = await axios.post<LinkedInTokenResponse>(
        `${this.baseUrl}/accessToken`,
        new URLSearchParams({
          grant_type: "authorization_code",
          code,
          redirect_uri: redirectUri,
          client_id: this.clientId,
          client_secret: this.clientSecret,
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
          `LinkedIn OAuth error: ${response.data.error} - ${response.data.error_description || "Unknown error"}`,
        );
      }

      // Validate required fields
      if (!response.data.access_token) {
        throw new Error("Invalid token response from LinkedIn OAuth");
      }

      return {
        accessToken: response.data.access_token,
        refreshToken: undefined, // LinkedIn doesn't provide refresh tokens
        expiresIn: response.data.expires_in,
        tokenType: response.data.token_type,
      };
    } catch (error: any) {
      if (error.isAxiosError) {
        if (error.response?.data?.error) {
          throw new Error(
            `LinkedIn OAuth error: ${error.response.data.error} - ${error.response.data.error_description || error.message}`,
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
      // First, get user profile info
      const profileResponse = await axios.get<LinkedInUserInfoResponse>(
        `${this.userInfoUrl}?projection=(id,firstName,lastName,profilePicture(displayImage~:playableStreams))`,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        },
      );

      // Then, get email address separately
      const emailResponse = await axios.get<any>(
        `${this.emailUrl}?q=members&projection=(elements*(handle~))`,
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        },
      );

      // Extract email from response
      let email = "";
      if (emailResponse.data?.elements?.[0]?.["handle~"]?.emailAddress) {
        email = emailResponse.data.elements[0]["handle~"].emailAddress;
      }

      // Validate required fields
      if (!profileResponse.data.id || !email) {
        throw new Error("Invalid user info response from LinkedIn OAuth");
      }

      // Extract first and last name
      const firstName = profileResponse.data.firstName?.localized?.en_US || "";
      const lastName = profileResponse.data.lastName?.localized?.en_US || "";

      // Extract profile picture URL if available
      let picture = "";
      if (profileResponse.data.profilePicture) {
        // LinkedIn API returns profile picture data in a nested structure
        const profileData: any = profileResponse.data.profilePicture;
        if (profileData && profileData["displayImage~"] && profileData["displayImage~"].elements && profileData["displayImage~"].elements[0] && profileData["displayImage~"].elements[0].identifiers && profileData["displayImage~"].elements[0].identifiers[0]) {
          picture = profileData["displayImage~"].elements[0].identifiers[0].identifier;
        }
      }

      return {
        id: profileResponse.data.id,
        email,
        name: `${firstName} ${lastName}`.trim(),
        firstName,
        lastName,
        picture,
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