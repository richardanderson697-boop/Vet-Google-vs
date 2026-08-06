import { apiClient } from '@/lib/api-client';
import { User, AuthTokens } from '@/types';

interface LoginCredentials {
  email: string;
  password: string;
}

interface MFAVerification {
  email: string;
  token: string;
}

interface RegisterData {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  role: string;
}

export const authService = {
  async login(credentials: LoginCredentials): Promise<{ user: User; tokens: AuthTokens; requiresMFA: boolean }> {
    const response = await apiClient.post<any>('/auth/login', credentials);
    
    if (response.requiresMFA) {
      return { requiresMFA: true, user: null as any, tokens: null as any };
    }

    if (response.tokens) {
      apiClient.setTokens(response.tokens);
    }
    if (response.user) {
      localStorage.setItem('user', JSON.stringify(response.user));
    }
    
    return response;
  },

  async verifyMFA(data: MFAVerification): Promise<{ user: User; tokens: AuthTokens }> {
    const response = await apiClient.post<any>('/auth/mfa/verify', data);
    
    if (response.tokens) {
      apiClient.setTokens(response.tokens);
    }
    if (response.user) {
      localStorage.setItem('user', JSON.stringify(response.user));
    }
    
    return response;
  },

  async register(data: RegisterData): Promise<{ user: User; tokens: AuthTokens }> {
    const response = await apiClient.post<any>('/auth/register', data);
    
    if (response.tokens) {
      apiClient.setTokens(response.tokens);
    }
    if (response.user) {
      localStorage.setItem('user', JSON.stringify(response.user));
    }
    
    return response;
  },

  async logout(): Promise<void> {
    try {
      await apiClient.post('/auth/logout');
    } catch (e) {
      // Ignore network errors on logout
    }
    apiClient.logout();
    localStorage.removeItem('user');
  },

  getCurrentUser(): User | null {
    const userJson = localStorage.getItem('user');
    return userJson ? JSON.parse(userJson) : null;
  },

  async setupMFA(): Promise<{ secret: string; qrCodeUri: string }> {
    return apiClient.post('/auth/mfa/setup');
  },

  async enableMFA(token: string): Promise<{ backupCodes: string[] }> {
    return apiClient.post('/auth/mfa/enable', { token });
  },
};
