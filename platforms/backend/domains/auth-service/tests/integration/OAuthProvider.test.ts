import { describe, it, expect, beforeEach, jest } from "@jest/globals";
import axios from "axios";
import { FacebookOAuthProvider } from "../../src/infrastructure/services/FacebookOAuthProvider";
import { GoogleOAuthProvider } from "../../src/infrastructure/services/GoogleOAuthProvider";

// Mock axios
jest.mock("axios");
const mockedAxios = axios as jest.Mocked<typeof axios>;

describe("OAuthProvider Integration", () => {
  const facebookClientId = "facebook-client-id";
  const facebookClientSecret = "facebook-client-secret";
  const googleClientId = "google-client-id";
  const googleClientSecret = "google-client-secret";

  let facebookOAuthProvider: FacebookOAuthProvider;
  let googleOAuthProvider: GoogleOAuthProvider;

  beforeEach(() => {
    facebookOAuthProvider = new FacebookOAuthProvider(
      facebookClientId,
      facebookClientSecret,
    );
    googleOAuthProvider = new GoogleOAuthProvider(
      googleClientId,
      googleClientSecret,
    );
    mockedAxios.get.mockReset();
    mockedAxios.post.mockReset();
  });

  describe("Facebook OAuth Integration", () => {
    it("should exchange authorization code for access token", async () => {
      const code = "auth-code";
      const redirectUri = "https://example.com/callback";

      // Mock the Facebook API response
      mockedAxios.get.mockResolvedValue({
        data: {
          access_token: "facebook-access-token",
          token_type: "Bearer",
          expires_in: 3600,
        },
        status: 200,
        statusText: 'OK',
        headers: {},
        config: {} as any,
      });

      const result = await facebookOAuthProvider.exchangeCodeForToken(
        code,
        redirectUri,
      );

      expect(result).toEqual({
        accessToken: "facebook-access-token",
        expiresIn: 3600,
        tokenType: "Bearer",
      });

      expect(mockedAxios.get).toHaveBeenCalledWith(
        "https://graph.facebook.com/v18.0/oauth/access_token",
        {
          params: {
            client_id: facebookClientId,
            client_secret: facebookClientSecret,
            code,
            redirect_uri: redirectUri,
          },
        },
      );
    });

    it("should get user information from Facebook", async () => {
      const accessToken = "facebook-access-token";

      // Mock the Facebook API response
      mockedAxios.get.mockResolvedValue({
        data: {
          id: "facebook-user-id",
          email: "user@example.com",
          name: "John Doe",
          first_name: "John",
          last_name: "Doe",
          picture: {
            data: {
              url: "https://example.com/picture.jpg",
            },
          },
          verified: true,
        },
        status: 200,
        statusText: 'OK',
        headers: {},
        config: {} as any,
      });

      const result = await facebookOAuthProvider.getUserInfo(accessToken);

      expect(result).toEqual({
        id: "facebook-user-id",
        email: "user@example.com",
        name: "John Doe",
        firstName: "John",
        lastName: "Doe",
        picture: "https://example.com/picture.jpg",
      });

      expect(mockedAxios.get).toHaveBeenCalledWith(
        "https://graph.facebook.com/v18.0/me",
        {
          params: {
            access_token: accessToken,
            fields: "id,email,name,first_name,last_name,picture,verified",
          },
        },
      );
    });

    it("should handle Facebook API errors gracefully", async () => {
      const code = "invalid-auth-code";
      const redirectUri = "https://example.com/callback";

      // Mock Facebook API error
      mockedAxios.get.mockRejectedValue(
        new Error("Invalid authorization code"),
      );

      await expect(
        facebookOAuthProvider.exchangeCodeForToken(code, redirectUri),
      ).rejects.toThrow(
        "Failed to exchange code for token: Invalid authorization code",
      );
    });
  });

  describe("Google OAuth Integration", () => {
    it("should exchange authorization code for access token", async () => {
      const code = "auth-code";
      const redirectUri = "https://example.com/callback";

      // Mock the Google API response
      mockedAxios.post.mockResolvedValue({
        data: {
          access_token: "google-access-token",
          refresh_token: "google-refresh-token",
          token_type: "Bearer",
          expires_in: 3600,
        },
        status: 200,
        statusText: 'OK',
        headers: {},
        config: {} as any,
      });

      const result = await googleOAuthProvider.exchangeCodeForToken(
        code,
        redirectUri,
      );

      expect(result).toEqual({
        accessToken: "google-access-token",
        refreshToken: "google-refresh-token",
        expiresIn: 3600,
        tokenType: "Bearer",
      });

      expect(mockedAxios.post).toHaveBeenCalledWith(
        "https://oauth2.googleapis.com/token",
        expect.any(URLSearchParams),
        {
          headers: {
            "Content-Type": "application/x-www-form-urlencoded",
          },
        },
      );
    });

    it("should get user information from Google", async () => {
      const accessToken = "google-access-token";

      // Mock the Google API response
      mockedAxios.get.mockResolvedValue({
        data: {
          id: "google-user-id",
          email: "user@example.com",
          name: "John Doe",
          given_name: "John",
          family_name: "Doe",
          picture: "https://example.com/picture.jpg",
          verified_email: true,
        },
        status: 200,
        statusText: 'OK',
        headers: {},
        config: {} as any,
      });

      const result = await googleOAuthProvider.getUserInfo(accessToken);

      expect(result).toEqual({
        id: "google-user-id",
        email: "user@example.com",
        name: "John Doe",
        firstName: "John",
        lastName: "Doe",
        picture: "https://example.com/picture.jpg",
      });

      expect(mockedAxios.get).toHaveBeenCalledWith(
        "https://www.googleapis.com/oauth2/v2/userinfo",
        {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        },
      );
    });

    it("should handle Google API errors gracefully", async () => {
      const code = "invalid-auth-code";
      const redirectUri = "https://example.com/callback";

      // Mock Google API error
      mockedAxios.post.mockRejectedValue(new Error("Invalid grant"));

      await expect(
        googleOAuthProvider.exchangeCodeForToken(code, redirectUri),
      ).rejects.toThrow("Failed to exchange code for token: Invalid grant");
    });
  });

  describe("OAuth Integration with Auth Service", () => {
    it("should integrate with authentication flow", async () => {
      const code = "auth-code";
      const redirectUri = "https://example.com/callback";
      const accessToken = "access-token";

      // Mock Facebook token exchange
      mockedAxios.get.mockResolvedValueOnce({
        data: {
          access_token: accessToken,
          token_type: "Bearer",
          expires_in: 3600,
        },
        status: 200,
        statusText: 'OK',
        headers: {},
        config: {} as any,
      });

      // Mock Facebook user info
      mockedAxios.get.mockResolvedValueOnce({
        data: {
          id: "oauth-user-id",
          email: "oauthuser@example.com",
          name: "OAuth User",
          first_name: "OAuth",
          last_name: "User",
          verified: true,
        },
        status: 200,
        statusText: 'OK',
        headers: {},
        config: {} as any,
      });

      // Exchange code for token
      const tokenResult = await facebookOAuthProvider.exchangeCodeForToken(
        code,
        redirectUri,
      );
      expect(tokenResult.accessToken).toBe(accessToken);

      // Get user info
      const userInfo = await facebookOAuthProvider.getUserInfo(
        tokenResult.accessToken,
      );
      expect(userInfo.email).toBe("oauthuser@example.com");
      expect(userInfo.name).toBe("OAuth User");
    });
  });

  describe("Performance", () => {
    it("should handle OAuth requests efficiently", async () => {
      const code = "auth-code";
      const redirectUri = "https://example.com/callback";
      const accessToken = "access-token";

      // Mock responses
      mockedAxios.get.mockResolvedValue({
        data: {
          access_token: accessToken,
          token_type: "Bearer",
          expires_in: 3600,
        },
        status: 200,
        statusText: 'OK',
        headers: {},
        config: {} as any,
      });

      mockedAxios.post.mockResolvedValue({
        data: {
          access_token: accessToken,
          refresh_token: "refresh-token",
          token_type: "Bearer",
          expires_in: 3600,
        },
        status: 200,
        statusText: 'OK',
        headers: {},
        config: {} as any,
      });

      // Measure Facebook token exchange performance
      const fbStart = Date.now();
      await facebookOAuthProvider.exchangeCodeForToken(code, redirectUri);
      const fbEnd = Date.now();

      expect(fbEnd - fbStart).toBeLessThan(1000); // Should complete within 1 second

      // Measure Google token exchange performance
      const googleStart = Date.now();
      await googleOAuthProvider.exchangeCodeForToken(code, redirectUri);
      const googleEnd = Date.now();

      expect(googleEnd - googleStart).toBeLessThan(1000); // Should complete within 1 second
    });
  });
});
