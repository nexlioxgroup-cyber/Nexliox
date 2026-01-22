import axios from "axios";
import { FacebookOAuthProvider } from "../../src/infrastructure/services/FacebookOAuthProvider";

// Mock axios
jest.mock("axios");
const mockedAxios = axios as jest.Mocked<typeof axios>;

describe("FacebookOAuthProvider", () => {
  let facebookOAuthProvider: FacebookOAuthProvider;
  const clientId = "test-client-id";
  const clientSecret = "test-client-secret";

  beforeEach(() => {
    facebookOAuthProvider = new FacebookOAuthProvider(clientId, clientSecret);
    mockedAxios.get.mockReset();
    mockedAxios.post.mockReset();
  });

  describe("exchangeCodeForToken", () => {
    it("should exchange authorization code for access token", async () => {
      const code = "auth-code";
      const redirectUri = "https://example.com/callback";

      // Mock the axios response
      mockedAxios.get.mockResolvedValue({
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

      const result = await facebookOAuthProvider.exchangeCodeForToken(
        code,
        redirectUri,
      );

      expect(result).toEqual({
        accessToken: "access-token",
        expiresIn: 3600,
        tokenType: "Bearer",
      });

      expect(mockedAxios.get).toHaveBeenCalledWith(
        "https://graph.facebook.com/v18.0/oauth/access_token",
        {
          params: {
            client_id: clientId,
            client_secret: clientSecret,
            code,
            redirect_uri: redirectUri,
          },
        },
      );
    });

    it("should throw an error when token exchange fails", async () => {
      const code = "auth-code";
      const redirectUri = "https://example.com/callback";

      // Mock the axios error response
      mockedAxios.get.mockRejectedValue(new Error("Network error"));

      await expect(
        facebookOAuthProvider.exchangeCodeForToken(code, redirectUri),
      ).rejects.toThrow("Failed to exchange code for token: Network error");
    });
  });

  describe("getUserInfo", () => {
    it("should get user information from Facebook", async () => {
      const accessToken = "access-token";

      // Mock the axios response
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

    it("should handle user info response without picture", async () => {
      const accessToken = "access-token";

      // Mock the axios response without picture
      mockedAxios.get.mockResolvedValue({
        data: {
          id: "facebook-user-id",
          email: "user@example.com",
          name: "John Doe",
          first_name: "John",
          last_name: "Doe",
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
        picture: undefined,
      });
    });

    it("should throw an error when getting user info fails", async () => {
      const accessToken = "access-token";

      // Mock the axios error response
      mockedAxios.get.mockRejectedValue(new Error("Network error"));

      await expect(
        facebookOAuthProvider.getUserInfo(accessToken),
      ).rejects.toThrow("Failed to get user info: Network error");
    });
  });
});