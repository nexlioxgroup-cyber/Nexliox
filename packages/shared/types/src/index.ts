// Common types used across the Nexliox platform

export interface User {
  id: string;
  username: string;
  email: string;
  phone: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface AuthToken {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
}

export interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  error?: {
    code: string;
    message: string;
  };
  pagination?: Pagination;
}

export interface ValidationError {
  field: string;
  message: string;
}

export interface ServiceError {
  code: string;
  message: string;
  details?: any;
}

// Event types
export interface DomainEvent {
  id: string;
  type: string;
  payload: any;
  timestamp: Date;
  userId?: string;
}

// Configuration types
export interface ServiceConfig {
  serviceName: string;
  version: string;
  environment: string;
  port: number;
}

// Health check types
export interface HealthCheckResult {
  status: 'ok' | 'error';
  timestamp: Date;
  checks: {
    [key: string]: {
      status: 'ok' | 'error';
      message?: string;
    };
  };
}