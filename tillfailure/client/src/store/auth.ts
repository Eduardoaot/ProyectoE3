import { create } from 'zustand';
import { api } from '../lib/api';
import type { User } from '../lib/types';

type RegisterInput = {
  name: string;
  email: string;
  password: string;
  birthDate: string;
  acceptTerms: boolean;
  acceptPrivacy: boolean;
};

type AuthState = {
  user: User | null;
  status: 'idle' | 'loading' | 'ready';
  restore: () => Promise<void>;
  login: (email: string, password: string) => Promise<User>;
  register: (input: RegisterInput) => Promise<User>;
  logout: () => Promise<void>;
  clear: () => void;
};

export const useAuth = create<AuthState>((set) => ({
  user: null,
  status: 'idle',
  restore: async () => {
    set({ status: 'loading' });
    try {
      const { user } = await api<{ user: User | null }>('/auth/me');
      set({ user, status: 'ready' });
    } catch {
      set({ user: null, status: 'ready' });
    }
  },
  login: async (email, password) => {
    const { user } = await api<{ user: User }>('/auth/login', 'POST', { email, password });
    set({ user, status: 'ready' });
    return user;
  },
  register: async (input) => {
    const { user } = await api<{ user: User }>('/auth/register', 'POST', input);
    set({ user, status: 'ready' });
    return user;
  },
  logout: async () => {
    await api('/auth/logout', 'POST').catch(() => undefined);
    set({ user: null, status: 'ready' });
  },
  clear: () => set({ user: null, status: 'ready' }),
}));
