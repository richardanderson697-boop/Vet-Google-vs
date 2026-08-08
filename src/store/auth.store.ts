import { create } from 'zustand';
import { User } from '@/types';
import { authService } from '@/services/auth.service';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<{ requiresMFA: boolean; mfaSessionToken?: string; email?: string }>;
  verifyMFA: (email: string, code: string, mfaSessionToken?: string) => Promise<void>;
  logout: () => Promise<void>;
  register: (data: any) => Promise<void>;
  forgotPassword: (email: string) => Promise<{ success: boolean; resetToken?: string; message: string }>;
  resetPassword: (data: { email: string; resetToken: string; newPassword: string }) => Promise<{ success: boolean; message: string }>;
  initialize: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isAuthenticated: false,
  isLoading: true,

  initialize: () => {
    let user = authService.getCurrentUser();
    const hasLoggedOut = localStorage.getItem('has_logged_out');

    // On very first app load before any explicit logout or login, default to initial preview user
    if (!user && !hasLoggedOut) {
      user = {
        id: 'user-vet-1',
        email: 'dr.smith@vetclinic.com',
        firstName: 'Sarah',
        lastName: 'Smith',
        role: 'veterinarian',
        clinicId: 'clinic-1',
        mfaEnabled: true,
      };
      localStorage.setItem('user', JSON.stringify(user));
    }

    if (user) {
      set({ user, isAuthenticated: true, isLoading: false });
    } else {
      set({ user: null, isAuthenticated: false, isLoading: false });
    }
  },

  login: async (email: string, password: string) => {
    const response = await authService.login({ email, password });
    
    if (response.requiresMFA) {
      return { 
        requiresMFA: true, 
        mfaSessionToken: response.mfaSessionToken, 
        email: response.email 
      };
    }

    // Clear logout flag on successful login
    localStorage.removeItem('has_logged_out');
    set({ user: response.user, isAuthenticated: true });
    return { requiresMFA: false };
  },

  verifyMFA: async (email: string, code: string, mfaSessionToken?: string) => {
    const response = await authService.verifyMFA({ email, code, mfaSessionToken });
    localStorage.removeItem('has_logged_out');
    set({ user: response.user, isAuthenticated: true });
  },

  logout: async () => {
    await authService.logout();
    set({ user: null, isAuthenticated: false });
  },

  register: async (data: any) => {
    const response = await authService.register(data);
    localStorage.removeItem('has_logged_out');
    set({ user: response.user, isAuthenticated: true });
  },

  forgotPassword: async (email: string) => {
    return await authService.forgotPassword(email);
  },

  resetPassword: async (data: { email: string; resetToken: string; newPassword: string }) => {
    return await authService.resetPassword(data);
  },
}));

