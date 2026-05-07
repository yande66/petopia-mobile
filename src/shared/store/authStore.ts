import { create } from 'zustand';
import type { UserProfile, AvatarConfig } from '@shared/types';

interface AuthState {
  isAuthenticated: boolean;
  isOnboarded: boolean;
  user: UserProfile | null;
  token: string | null;

  // Actions
  setOnboarded: (value: boolean) => void;
  login: (user: UserProfile, token: string) => void;
  logout: () => void;
  updateAvatar: (config: AvatarConfig) => void;
  updateProfile: (updates: Partial<UserProfile>) => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  isAuthenticated: false,
  isOnboarded: false,
  user: null,
  token: null,

  setOnboarded: (value) => set({ isOnboarded: value }),

  login: (user, token) =>
    set({
      isAuthenticated: true,
      user,
      token,
    }),

  logout: () =>
    set({
      isAuthenticated: false,
      user: null,
      token: null,
    }),

  updateAvatar: (config) =>
    set((state) => ({
      user: state.user
        ? { ...state.user, avatarConfig: config }
        : null,
    })),

  updateProfile: (updates) =>
    set((state) => ({
      user: state.user
        ? { ...state.user, ...updates }
        : null,
    })),
}));
