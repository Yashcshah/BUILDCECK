import { create } from 'zustand';
import { supabase } from '@/src/lib/supabase';
import { User } from '@/src/types';

interface AuthState {
  user: User | null;
  isLoading: boolean;
  error: string | null;

  initialize: () => Promise<void>;
  login: (email: string, password: string) => Promise<void>;
  register: (email: string, password: string, fullName: string, orgName: string) => Promise<void>;
  logout: () => Promise<void>;
  clearError: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isLoading: true,
  error: null,

  initialize: async () => {
    try {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (session?.user) {
        const { data: user } = await supabase
          .from('users')
          .select('*')
          .eq('id', session.user.id)
          .single();
        set({ user, isLoading: false });
      } else {
        set({ isLoading: false });
      }
    } catch {
      set({ isLoading: false });
    }

    // Listen for auth changes (token refresh, logout from another device)
    supabase.auth.onAuthStateChange(async (event, session) => {
      if (session?.user) {
        const { data: user } = await supabase
          .from('users')
          .select('*')
          .eq('id', session.user.id)
          .single();
        set({ user: user ?? null });
      } else {
        set({ user: null });
      }
    });
  },

  login: async (email, password) => {
    set({ isLoading: true, error: null });
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      set({ error: error.message, isLoading: false });
    } else {
      set({ isLoading: false });
    }
  },

  register: async (email, password, fullName, orgName) => {
    set({ isLoading: true, error: null });

    // 1. Create Supabase auth user
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password,
    });
    if (authError || !authData.user) {
      set({ error: authError?.message ?? 'Registration failed', isLoading: false });
      return;
    }

    // 2. Create org
    const { data: org, error: orgError } = await supabase
      .from('orgs')
      .insert({ name: orgName })
      .select()
      .single();
    if (orgError || !org) {
      set({ error: orgError?.message ?? 'Failed to create organisation', isLoading: false });
      return;
    }

    // 3. Create user profile (RLS: id must match auth.uid())
    const { error: userError } = await supabase.from('users').insert({
      id: authData.user.id,
      org_id: org.id,
      email,
      full_name: fullName,
      role: 'admin',
    });
    if (userError) {
      set({ error: userError.message, isLoading: false });
      return;
    }

    set({ isLoading: false });
  },

  logout: async () => {
    await supabase.auth.signOut();
    set({ user: null });
  },

  clearError: () => set({ error: null }),
}));
