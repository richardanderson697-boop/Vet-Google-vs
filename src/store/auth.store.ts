import { create } from 'zustand';
import { User } from '@/types';
import { authService } from '@/services/auth.service';

interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<{ requiresMFA: boolean }>;
  verifyMFA: (email: string, token: string) => Promise<void>;
  logout: () => Promise<void>;
  register: (data: any) => Promise<void>;
  initialize: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isAuthenticated: false,
  isLoading: true,

  initialize: () => {
    let user = authService.getCurrentUser();
    if (!user) {
      // Default initial mock user for instant preview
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
    set({ user, isAuthenticated: !!user, isLoading: false });
  },

  login: async (email: string, password: string) => {
    const response = await authService.login({ email, password });
    
    if (response.requiresMFA) {
      return { requiresMFA: true };
    }

    set({ user: response.user, isAuthenticated: true });
    return { requiresMFA: false };
  },

  verifyMFA: async (email: string, token: string) => {
    const response = await authService.verifyMFA({ email, token });
    set({ user: response.user, isAuthenticated: true });
  },

  logout: async () => {
    await authService.logout();
    set({ user: null, isAuthenticated: false });
  },

  register: async (data: any) => {
    const response = await authService.register(data);
    set({ user: response.user, isAuthenticated: true });
  },
}));
