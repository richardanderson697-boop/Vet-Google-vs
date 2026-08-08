import { apiClient } from '@/lib/api-client';
import { User, AuthTokens } from '@/types';

interface LoginCredentials {
  email: string;
  password: string;
}

interface MFAVerification {
  email: string;
  code: string;
  mfaSessionToken?: string;
}

interface RegisterData {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  role: string;
}

export const authService = {
  async login(credentials: LoginCredentials): Promise<{ 
    user: User; 
    tokens: AuthTokens; 
    requiresMFA: boolean; 
    mfaSessionToken?: string; 
    email?: string 
  }> {
    const response = await apiClient.post<any>('/auth/login', credentials);
    
    if (response.requiresMFA) {
      return {
        requiresMFA: true,
        mfaSessionToken: response.mfaSessionToken,
        email: response.email,
        user: null as any,
        tokens: null as any,
      };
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

  async forgotPassword(email: string): Promise<{ success: boolean; resetToken?: string; message: string }> {
    return apiClient.post('/auth/forgot-password', { email });
  },

  async resetPassword(data: { email: string; resetToken: string; newPassword: string }): Promise<{ success: boolean; message: string }> {
    return apiClient.post('/auth/reset-password', data);
  },

  async changePassword(data: { email: string; currentPassword: string; newPassword: string }): Promise<{ success: boolean; message: string }> {
    return apiClient.post('/auth/change-password', data);
  },

  async logout(): Promise<void> {
    try {
      await apiClient.post('/auth/logout');
    } catch (e) {
      // Ignore network errors on logout
    }
    apiClient.logout();
    localStorage.removeItem('user');
    localStorage.setItem('has_logged_out', 'true');
  },

  getCurrentUser(): User | null {
    const userJson = localStorage.getItem('user');
    if (!userJson) return null;
    try {
      return JSON.parse(userJson);
    } catch (e) {
      return null;
    }
  },

  async setupMFA(): Promise<{ secret: string; qrCodeUri: string }> {
    return apiClient.post('/auth/mfa/setup');
  },

  async enableMFA(token: string): Promise<{ backupCodes: string[] }> {
    return apiClient.post('/auth/mfa/enable', { token });
  },
};

