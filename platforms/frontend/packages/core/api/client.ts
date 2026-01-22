import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios';

// Create axios instance with default configuration
const apiClient: AxiosInstance = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_BASE_URL || 'https://api.nexliox.com',
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// We'll configure interceptors externally to avoid circular dependencies
// This allows the auth context to provide the auth functions

// Function to set up auth interceptors
export const setupAuthInterceptors = (
  getAuthToken: () => string | null,
  setAuthToken: (token: string) => void,
  removeAuthToken: () => void
) => {
  // Request interceptor to add auth token
  apiClient.interceptors.request.use(
    (config: AxiosRequestConfig) => {
      const token = getAuthToken();
      if (token) {
        config.headers = {
          ...config.headers,
          Authorization: `Bearer ${token}`,
        };
      }
      return config;
    },
    (error: any) => {
      return Promise.reject(error);
    }
  );

  // Response interceptor to handle token refresh and errors
  apiClient.interceptors.response.use(
    (response: AxiosResponse) => {
      return response;
    },
    async (error: any) => {
      const originalRequest = error.config;

      // If unauthorized and not already trying to refresh
      if (error.response?.status === 401 && !originalRequest._retry) {
        originalRequest._retry = true;

        try {
          // Attempt token refresh
          const refreshToken = localStorage.getItem('refreshToken');
          if (!refreshToken) {
            removeAuthToken();
            window.location.href = '/login';
            return Promise.reject(error);
          }

          const refreshResponse = await axios.post(`${process.env.NEXT_PUBLIC_API_BASE_URL || 'https://api.nexliox.com'}/auth/refresh`, {
            refreshToken,
          });

          const { accessToken } = refreshResponse.data;
          setAuthToken(accessToken);

          // Retry original request with new token
          originalRequest.headers.Authorization = `Bearer ${accessToken}`;
          return apiClient(originalRequest);
        } catch (refreshError) {
          // Token refresh failed, logout user
          removeAuthToken();
          window.location.href = '/login';
          return Promise.reject(refreshError);
        }
      }

      return Promise.reject(error);
    }
  );
};

// Type for API response
export interface ApiResponse<T> {
  data: T;
  message: string;
  success: boolean;
  timestamp: string;
}

// Generic API methods
export const api = {
  get: <T>(url: string, config?: AxiosRequestConfig): Promise<AxiosResponse<ApiResponse<T>>> => {
    return apiClient.get<ApiResponse<T>>(url, config);
  },

  post: <T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<AxiosResponse<ApiResponse<T>>> => {
    return apiClient.post<ApiResponse<T>>(url, data, config);
  },

  put: <T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<AxiosResponse<ApiResponse<T>>> => {
    return apiClient.put<ApiResponse<T>>(url, data, config);
  },

  patch: <T>(url: string, data?: any, config?: AxiosRequestConfig): Promise<AxiosResponse<ApiResponse<T>>> => {
    return apiClient.patch<ApiResponse<T>>(url, data, config);
  },

  delete: <T>(url: string, config?: AxiosRequestConfig): Promise<AxiosResponse<ApiResponse<T>>> => {
    return apiClient.delete<ApiResponse<T>>(url, config);
  },
};

// Export the axios instance
export { apiClient };

// Export types
export type { AxiosResponse, AxiosRequestConfig, AxiosInstance } from 'axios';