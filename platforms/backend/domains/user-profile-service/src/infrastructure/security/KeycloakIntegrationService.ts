import axios from 'axios';

export interface KeycloakUser {
  id: string;
  username: string;
  email: string;
  firstName?: string;
  lastName?: string;
  enabled: boolean;
  emailVerified: boolean;
  attributes?: Record<string, string[]>;
}

export interface KeycloakRole {
  id: string;
  name: string;
  description?: string;
  composite: boolean;
  clientRole: boolean;
}

export class KeycloakIntegrationService {
  private axiosInstance: any;
  private adminToken: string | null = null;
  private tokenExpiry: number | null = null;

  constructor(
    private keycloakBaseUrl: string,
    private realm: string,
    private clientId: string,
    private clientSecret: string
  ) {
    this.axiosInstance = axios.create({
      baseURL: `${keycloakBaseUrl}/admin/realms/${realm}`,
      timeout: 10000
    });

    // Add request interceptor to add auth header
    this.axiosInstance.interceptors.request.use(async (config: any) => {
      if (!this.adminToken || (this.tokenExpiry && Date.now() > this.tokenExpiry)) {
        await this.refreshAdminToken();
      }
      
      if (this.adminToken) {
        config.headers.Authorization = `Bearer ${this.adminToken}`;
      }
      
      return config;
    });
  }

  private async refreshAdminToken(): Promise<void> {
    try {
      const response: any = await axios.post(
        `${this.keycloakBaseUrl}/realms/master/protocol/openid-connect/token`,
        new URLSearchParams({
          grant_type: 'client_credentials',
          client_id: this.clientId,
          client_secret: this.clientSecret
        }),
        {
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded'
          }
        }
      );

      this.adminToken = response.data.access_token;
      this.tokenExpiry = Date.now() + (response.data.expires_in * 1000) - 60000; // Refresh 1 minute early
    } catch (error: any) {
      console.error('Failed to refresh Keycloak admin token:', error);
      throw new Error('Unable to authenticate with Keycloak');
    }
  }

  async createUser(user: Omit<KeycloakUser, 'id'>): Promise<string> {
    try {
      const response: any = await this.axiosInstance.post('/users', {
        username: user.username,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        enabled: user.enabled,
        emailVerified: user.emailVerified,
        attributes: user.attributes
      });

      // Extract user ID from Location header
      const location = response.headers.location;
      const userId = location?.split('/').pop() || '';
      
      return userId;
    } catch (error: any) {
      console.error('Failed to create Keycloak user:', error);
      throw new Error('Unable to create user in Keycloak');
    }
  }

  async getUserById(userId: string): Promise<KeycloakUser | null> {
    try {
      const response: any = await this.axiosInstance.get(`/users/${userId}`);
      return response.data;
    } catch (error: any) {
      if (error.response?.status === 404) {
        return null;
      }
      console.error('Failed to get Keycloak user:', error);
      throw new Error('Unable to retrieve user from Keycloak');
    }
  }

  async getUserByUsername(username: string): Promise<KeycloakUser | null> {
    try {
      const response: any = await this.axiosInstance.get('/users', {
        params: { username }
      });
      
      if (response.data.length > 0) {
        return response.data[0];
      }
      
      return null;
    } catch (error: any) {
      console.error('Failed to get Keycloak user by username:', error);
      throw new Error('Unable to retrieve user from Keycloak');
    }
  }

  async updateUser(userId: string, updates: Partial<KeycloakUser>): Promise<void> {
    try {
      await this.axiosInstance.put(`/users/${userId}`, updates);
    } catch (error: any) {
      console.error('Failed to update Keycloak user:', error);
      throw new Error('Unable to update user in Keycloak');
    }
  }

  async deleteUser(userId: string): Promise<void> {
    try {
      await this.axiosInstance.delete(`/users/${userId}`);
    } catch (error: any) {
      console.error('Failed to delete Keycloak user:', error);
      throw new Error('Unable to delete user from Keycloak');
    }
  }

  async getUserRoles(userId: string): Promise<KeycloakRole[]> {
    try {
      const response: any = await this.axiosInstance.get(`/users/${userId}/role-mappings`);
      return response.data.realmMappings || [];
    } catch (error: any) {
      console.error('Failed to get Keycloak user roles:', error);
      throw new Error('Unable to retrieve user roles from Keycloak');
    }
  }

  async addUserRole(userId: string, roleId: string, roleName: string): Promise<void> {
    try {
      await this.axiosInstance.post(`/users/${userId}/role-mappings/realm`, [
        {
          id: roleId,
          name: roleName
        }
      ]);
    } catch (error: any) {
      console.error('Failed to add role to Keycloak user:', error);
      throw new Error('Unable to assign role to user in Keycloak');
    }
  }

  async removeUserRole(userId: string, roleId: string, roleName: string): Promise<void> {
    try {
      await this.axiosInstance.delete(`/users/${userId}/role-mappings/realm`, {
        data: [
          {
            id: roleId,
            name: roleName
          }
        ]
      });
    } catch (error: any) {
      console.error('Failed to remove role from Keycloak user:', error);
      throw new Error('Unable to remove role from user in Keycloak');
    }
  }

  async validateUserToken(token: string): Promise<boolean> {
    try {
      const response: any = await axios.post(
        `${this.keycloakBaseUrl}/realms/${this.realm}/protocol/openid-connect/userinfo`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );
      
      return response.status === 200;
    } catch (error: any) {
      console.error('Failed to validate user token with Keycloak:', error);
      return false;
    }
  }

  async getUserInfo(token: string): Promise<any> {
    try {
      const response: any = await axios.post(
        `${this.keycloakBaseUrl}/realms/${this.realm}/protocol/openid-connect/userinfo`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );
      
      return response.data;
    } catch (error: any) {
      console.error('Failed to get user info from Keycloak:', error);
      throw new Error('Unable to retrieve user information from Keycloak');
    }
  }
}