import { describe, it, expect, beforeEach, jest } from "@jest/globals";
import axios from "axios";
import { GoogleOAuthProvider } from "../../src/infrastructure/services/GoogleOAuthProvider";

// Mock axios
jest.mock("axios");
const mockedAxios = axios as jest.Mocked<typeof axios>;

describe("GoogleOAuthProvider", () => {
  let googleOAuthProvider: GoogleOAuthProvider;
  const clientId = "test-client-id";
  const clientSecret = "test-client-secret";

  beforeEach(() => {
    googleOAuthProvider = new GoogleOAuthProvider(clientId, clientSecret);
    mockedAxios.get.mockReset();
    mockedAxios.post.mockReset();
  });

  describe("exchangeCodeForToken", () => {
    it("should exchange authorization code for access token", async () => {
      const code = "auth-code";
      const redirectUri = "https://example.com/callback";

      // Mock the axios response
      mockedAxios.post.mockResolvedValue({
        data: {
          access_token: "access-token",
          refresh_token: "refresh-token",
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
        accessToken: "access-token",
        refreshToken: "refresh-token",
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

    it("should exchange authorization code without refresh token", async () => {
      const code = "auth-code";
      const redirectUri = "https://example.com/callback";

      // Mock the axios response without refresh_token
      mockedAxios.post.mockResolvedValue({
        data: {
          access_token: "access-token",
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
        accessToken: "access-token",
        refreshToken: undefined,
        expiresIn: 3600,
        tokenType: "Bearer",
      });
    });

    it("should throw an error when token exchange fails", async () => {
      const code = "auth-code";
      const redirectUri = "https://example.com/callback";

      // Mock the axios error response
      mockedAxios.post.mockRejectedValue(new Error("Network error"));

      await expect(
        googleOAuthProvider.exchangeCodeForToken(code, redirectUri),
      ).rejects.toThrow("Failed to exchange code for token: Network error");
    });
  });

  describe("getUserInfo", () => {
    it("should get user information from Google", async () => {
      const accessToken = "access-token";

      // Mock the axios response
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

    it("should throw an error when getting user info fails", async () => {
      const accessToken = "access-token";

      // Mock the axios error response
      mockedAxios.get.mockRejectedValue(new Error("Network error"));

      await expect(
        googleOAuthProvider.getUserInfo(accessToken),
      ).rejects.toThrow("Failed to get user info: Network error");
    });
  });
});
