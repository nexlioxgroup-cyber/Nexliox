import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios';

const VERCEL_URL = process.env.NEXT_PUBLIC_VERCEL_URL;
const API_BASE_URL = VERCEL_URL
  ? `https://${VERCEL_URL}`
  : process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3000';

/**
 * Axios-based API client with interceptors for token management and error handling.
 */
class ApiClient {
  private readonly axios: AxiosInstance;

  constructor() {
    this.axios = axios.create({
      baseURL: `${API_BASE_URL}/api/v1`,
      timeout: 15000,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    this.axios.interceptors.request.use(this._requestInterceptor);
    this.axios.interceptors.response.use(this._responseInterceptor, this._errorInterceptor);
  }

  private _requestInterceptor = (config: AxiosRequestConfig): AxiosRequestConfig => {
    if (typeof window !== 'undefined') {
      const token = localStorage.getItem('access_token');
      if (token && config.headers) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  };

  private _responseInterceptor = (response: AxiosResponse): AxiosResponse => {
    return response;
  };

  private _errorInterceptor = async (error: any) => {
    const originalRequest = error.config;
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      try {
        const refreshToken = localStorage.getItem('refresh_token');
        if (!refreshToken) return Promise.reject(error);

        const { data } = await axios.post(`${API_BASE_URL}/api/v1/auth/refresh`, { refreshToken });

        localStorage.setItem('access_token', data.accessToken);
        localStorage.setItem('refresh_token', data.refreshToken);

        axios.defaults.headers.common['Authorization'] = `Bearer ${data.accessToken}`;
        originalRequest.headers['Authorization'] = `Bearer ${data.accessToken}`;

        return this.axios(originalRequest);
      } catch (refreshError) {
        // On refresh failure, logout user
        if (typeof window !== 'undefined') {
          localStorage.removeItem('access_token');
          localStorage.removeItem('refresh_token');
          // Optionally redirect to login
          // window.location.href = '/login';
        }
        return Promise.reject(refreshError);
      }
    }
    return Promise.reject(error);
  };

  public get<T = any>(url: string, config?: AxiosRequestConfig): Promise<AxiosResponse<T>> {
    return this.axios.get<T>(url, config);
  }

  public post<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<AxiosResponse<T>> {
    return this.axios.post<T>(url, data, config);
  }

  public put<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<AxiosResponse<T>> {
    return this.axios.put<T>(url, data, config);
  }

  public patch<T = any>(url: string, data?: any, config?: AxiosRequestConfig): Promise<AxiosResponse<T>> {
    return this.axios.patch<T>(url, data, config);
  }

  public delete<T = any>(url: string, config?: AxiosRequestConfig): Promise<AxiosResponse<T>> {
    return this.axios.delete<T>(url, config);
  }
}

export const apiClient = new ApiClient();
