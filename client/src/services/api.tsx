// src/services/api.ts
import axios from 'axios';
import type { AxiosInstance, AxiosResponse, AxiosError } from 'axios';

const API_URL: string = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api: AxiosInstance = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

// Response types
export interface WelcomeMessage {
  message: string;
  timestamp?: string;
  version?: string;
}

export interface TestResponse {
  success?: boolean;
  status?: string;
  message: string;
}

export interface ApiErrorResponse {
  message: string;
  statusCode?: number;
  error?: string;
}

// Request interceptor
api.interceptors.request.use(
  (config) => {
    console.log(`[API Request] ${config.method?.toUpperCase()} ${config.url}`);
    return config;
  },
  (error: AxiosError) => {
    console.error('[API Request Error]', error);
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response: AxiosResponse) => {
    console.log(`[API Response] ${response.config.url}`, response.status);
    return response;
  },
  (error: AxiosError<ApiErrorResponse>) => {
    if (error.response) {
      console.error('[API Response Error]', {
        url: error.config?.url,
        status: error.response.status,
        data: error.response.data,
      });
      
      switch (error.response.status) {
        case 401:
          console.error('Unauthorized - Please login again');
          break;
        case 403:
          console.error('Forbidden - Insufficient permissions');
          break;
        case 404:
          console.error('Resource not found');
          break;
        case 500:
          console.error('Server error');
          break;
      }
    } else if (error.request) {
      console.error('[API Network Error]', error.message);
    } else {
      console.error('[API Setup Error]', error.message);
    }
    
    return Promise.reject(error);
  }
);

export const welcomeService = {
  getWelcomeMessage: async (): Promise<WelcomeMessage> => {
    try {
      const response: AxiosResponse<WelcomeMessage> = await api.get<WelcomeMessage>('/welcome');
      return response.data;
    } catch (error) {
      const axiosError = error as AxiosError<ApiErrorResponse>;
      console.error('Error fetching welcome message:', axiosError.message);
      throw error;
    }
  },
  
  testConnection: async (): Promise<TestResponse> => {
    try {
      const response: AxiosResponse<TestResponse> = await api.get<TestResponse>('/test');
      return response.data;
    } catch (error) {
      const axiosError = error as AxiosError<ApiErrorResponse>;
      console.error('Error testing connection:', axiosError.message);
      throw error;
    }
  }
};

export default api;