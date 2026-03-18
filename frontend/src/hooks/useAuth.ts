import { create } from 'zustand';
import Cookies from 'js-cookie';
import { authAPI } from '@/lib/api';

interface User {
  id: string;
  email: string;
  full_name: string;
  avatar_url?: string;
  role: 'user' | 'admin' | 'moderator';
  preferred_language?: string;
  state?: string;
  age?: number;
  occupation?: string;
  annual_income?: number;
}

interface AuthState {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  setUser: (user: User | null) => void;
  setToken: (token: string) => void;
  logout: () => void;
  fetchMe: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  token: typeof window !== 'undefined' ? (localStorage.getItem('token') || Cookies.get('token') || null) : null,
  isLoading: false,
  isAuthenticated: false,

  setUser: (user) => set({ user, isAuthenticated: !!user }),

  setToken: (token) => {
    localStorage.setItem('token', token);
    Cookies.set('token', token, { expires: 7, secure: process.env.NODE_ENV === 'production' });
    set({ token });
  },

  logout: () => {
    localStorage.removeItem('token');
    Cookies.remove('token');
    set({ user: null, token: null, isAuthenticated: false });
  },

  fetchMe: async () => {
    const token = get().token;
    if (!token) return;
    set({ isLoading: true });
    try {
      const { data } = await authAPI.getMe();
      set({ user: data, isAuthenticated: true });
    } catch {
      get().logout();
    } finally {
      set({ isLoading: false });
    }
  },
}));
