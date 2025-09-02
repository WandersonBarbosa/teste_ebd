import { apiService } from './apiService';
import type { LoginCredentials, AuthResponse, ApiResponse } from '../types';

class AuthService {
  async login(credentials: LoginCredentials) {
    return apiService.post<AuthResponse>('/auth/login', credentials);
  }

  async refreshToken(refreshToken: string) {
    return apiService.post<{ token: string; refreshToken: string }>('/auth/refresh', {
      refreshToken,
    });
  }

  async getCurrentUser() {
    return apiService.get<{ user: any }>('/auth/me');
  }

  async logout() {
    // Could add server-side logout if needed
    return Promise.resolve();
  }
}

export const authService = new AuthService();