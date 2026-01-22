/**
 * Auth Service Client
 * 
 * HTTP client for interacting with the Auth Service API.
 * Used by consumer services for authentication operations.
 */

interface AuthResponse<T> {
  success: boolean;
  data: T;
  error?: string;
}

interface User {
  id: string;
  email: string;
  username: string;
  verified: boolean;
  createdAt: string;
}

interface LoginResponse {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  tokenType: string;
  user: User;
}

interface TokenValidationResponse {
  valid: boolean;
  userId: string;
  permissions: string[];
  expiresAt: string;
}

interface RefreshTokenResponse {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

interface RegisterResponse {
  userId: string;
  email: string;
  verificationSent: boolean;
}

export class AuthServiceClient {
  private readonly baseUrl: string;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
  }

  async login(email: string, password: string): Promise<AuthResponse<LoginResponse>> {
    const response = await fetch(`${this.baseUrl}/api/v1/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, password }),
    });
    return response.json();
  }

  async validateToken(token: string): Promise<AuthResponse<TokenValidationResponse>> {
    const response = await fetch(`${this.baseUrl}/api/v1/auth/validate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`,
      },
    });
    return response.json();
  }

  async refreshToken(refreshToken: string): Promise<AuthResponse<RefreshTokenResponse>> {
    const response = await fetch(`${this.baseUrl}/api/v1/auth/refresh`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ refreshToken }),
    });
    return response.json();
  }

  async register(
    email: string,
    username: string,
    password: string
  ): Promise<AuthResponse<RegisterResponse>> {
    const response = await fetch(`${this.baseUrl}/api/v1/auth/register`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email, username, password }),
    });
    return response.json();
  }

  async requestPasswordReset(email: string): Promise<AuthResponse<{ success: boolean }>> {
    const response = await fetch(`${this.baseUrl}/api/v1/auth/password/reset`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email }),
    });
    return response.json();
  }

  async resetPassword(
    token: string,
    newPassword: string
  ): Promise<AuthResponse<{ success: boolean }>> {
    const response = await fetch(`${this.baseUrl}/api/v1/auth/password/reset/confirm`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ token, newPassword }),
    });
    return response.json();
  }

  async logout(accessToken: string): Promise<AuthResponse<{ success: boolean }>> {
    const response = await fetch(`${this.baseUrl}/api/v1/auth/logout`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${accessToken}`,
      },
    });
    return response.json();
  }
}
