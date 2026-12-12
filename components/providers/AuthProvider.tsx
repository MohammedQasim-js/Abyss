'use client';

import * as React from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';
import { isSupabaseConfigured, sanitizeRedirectPath } from '@/lib/supabase/config';

export interface UserProfile {
  id: string;
  display_name: string;
  avatar_url: string | null;
  created_at?: string;
}

export interface AuthActionResult {
  ok: boolean;
  error?: string;
  message?: string;
}

interface AuthContextValue {
  user: User | null;
  session: Session | null;
  profile: UserProfile | null;
  authLoading: boolean;
  supabaseConfigured: boolean;
  signIn: (email: string, password: string) => Promise<AuthActionResult>;
  signUp: (
    email: string,
    password: string,
    displayName?: string
  ) => Promise<AuthActionResult>;
  signOut: () => Promise<AuthActionResult>;
  requestPasswordReset: (email: string) => Promise<AuthActionResult>;
  updatePassword: (newPassword: string) => Promise<AuthActionResult>;
  updateProfile: (patch: {
    display_name?: string;
    avatar_url?: string | null;
  }) => Promise<AuthActionResult>;
  uploadAvatar: (file: File) => Promise<AuthActionResult>;
  removeAvatar: () => Promise<AuthActionResult>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = React.createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [supabaseConfigured] = React.useState<boolean>(() => isSupabaseConfigured());
  const [user, setUser] = React.useState<User | null>(null);
  const [session, setSession] = React.useState<Session | null>(null);
  const [profile, setProfile] = React.useState<UserProfile | null>(null);
  const [authLoading, setAuthLoading] = React.useState<boolean>(supabaseConfigured);

  const fetchProfile = React.useCallback(async () => {
    try {
      const res = await fetch('/api/account/profile', {
        method: 'GET',
        credentials: 'same-origin',
        cache: 'no-store',
      });
      if (!res.ok) return;
      const data = (await res.json()) as { profile?: UserProfile };
      if (data.profile) {
        setProfile(data.profile);
      }
    } catch {
      // Keep current profile state on transient error
    }
  }, []);

  React.useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      return;
    }

    let mounted = true;

    void supabase.auth
      .getSession()
      .then(async ({ data }) => {
        if (!mounted) return;
        const activeSession = data.session ?? null;
        setSession(activeSession);
        setUser(activeSession?.user ?? null);
        if (activeSession?.user) {
          await fetchProfile();
        } else {
          setProfile(null);
        }
        if (mounted) setAuthLoading(false);
      })
      .catch(() => {
        if (mounted) setAuthLoading(false);
      });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!mounted) return;
      setSession(nextSession);
      setUser(nextSession?.user ?? null);
      if (nextSession?.user) {
        void fetchProfile();
      } else {
        setProfile(null);
      }
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [fetchProfile]);

  const signIn = React.useCallback(
    async (email: string, password: string): Promise<AuthActionResult> => {
      const supabase = getSupabaseBrowserClient();
      if (!supabase) {
        return {
          ok: false,
          error:
            'Supabase is not configured in this environment. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to enable sign-in.',
        };
      }
      const { error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (error) {
        return { ok: false, error: error.message };
      }
      await fetchProfile();
      return { ok: true, message: 'Signed in to your ABYSS account.' };
    },
    [fetchProfile]
  );

  const signUp = React.useCallback(
    async (
      email: string,
      password: string,
      displayName?: string
    ): Promise<AuthActionResult> => {
      const supabase = getSupabaseBrowserClient();
      if (!supabase) {
        return {
          ok: false,
          error:
            'Supabase is not configured in this environment. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to create an account.',
        };
      }
      const origin = typeof window !== 'undefined' ? window.location.origin : '';
      const emailRedirectTo = origin
        ? `${origin}/auth/callback?next=${encodeURIComponent(sanitizeRedirectPath('/settings'))}`
        : undefined;

      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          emailRedirectTo,
          data: {
            display_name: (displayName ?? '').trim().slice(0, 60),
          },
        },
      });
      if (error) {
        return { ok: false, error: error.message };
      }
      if (data.session) {
        await fetchProfile();
        return { ok: true, message: 'Account created and signed in.' };
      }
      return {
        ok: true,
        message: 'Check your email inbox to confirm your ABYSS account before signing in.',
      };
    },
    [fetchProfile]
  );

  const signOut = React.useCallback(async (): Promise<AuthActionResult> => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      setUser(null);
      setSession(null);
      setProfile(null);
      return { ok: true };
    }
    const { error } = await supabase.auth.signOut();
    if (error) {
      return { ok: false, error: error.message };
    }
    setUser(null);
    setSession(null);
    setProfile(null);
    return { ok: true, message: 'Signed out cleanly.' };
  }, []);

  const requestPasswordReset = React.useCallback(
    async (email: string): Promise<AuthActionResult> => {
      const supabase = getSupabaseBrowserClient();
      if (!supabase) {
        return {
          ok: false,
          error:
            'Supabase is not configured in this environment. Configure Supabase keys to send password reset emails.',
        };
      }
      const origin = typeof window !== 'undefined' ? window.location.origin : '';
      const redirectTo = origin
        ? `${origin}/auth/callback?next=${encodeURIComponent('/auth/reset-password')}`
        : undefined;

      const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo,
      });
      if (error) {
        return { ok: false, error: error.message };
      }
      return {
        ok: true,
        message:
          'If an account exists for that email, a password reset link has been sent.',
      };
    },
    []
  );

  const updatePassword = React.useCallback(
    async (newPassword: string): Promise<AuthActionResult> => {
      const supabase = getSupabaseBrowserClient();
      if (!supabase) {
        return {
          ok: false,
          error: 'Supabase is not configured in this environment.',
        };
      }
      const { error } = await supabase.auth.updateUser({ password: newPassword });
      if (error) {
        return { ok: false, error: error.message };
      }
      return { ok: true, message: 'Your password has been updated.' };
    },
    []
  );

  const updateProfile = React.useCallback(
    async (patch: {
      display_name?: string;
      avatar_url?: string | null;
    }): Promise<AuthActionResult> => {
      try {
        const res = await fetch('/api/account/profile', {
          method: 'PATCH',
          credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(patch),
        });
        const data = (await res.json()) as { profile?: UserProfile; error?: string };
        if (!res.ok || !data.profile) {
          return { ok: false, error: data.error ?? 'Unable to update profile.' };
        }
        setProfile(data.profile);
        return { ok: true, message: 'Profile saved to your ABYSS account.' };
      } catch {
        return { ok: false, error: 'Network error while saving profile.' };
      }
    },
    []
  );

  const uploadAvatar = React.useCallback(async (file: File): Promise<AuthActionResult> => {
    try {
      const formData = new FormData();
      formData.append('avatar', file);
      const res = await fetch('/api/account/avatar', {
        method: 'POST',
        credentials: 'same-origin',
        body: formData,
      });
      const data = (await res.json()) as { profile?: UserProfile; error?: string };
      if (!res.ok || !data.profile) {
        return { ok: false, error: data.error ?? 'Unable to upload avatar.' };
      }
      setProfile(data.profile);
      return { ok: true, message: 'Avatar updated.' };
    } catch {
      return { ok: false, error: 'Network error while uploading avatar.' };
    }
  }, []);

  const removeAvatar = React.useCallback(async (): Promise<AuthActionResult> => {
    try {
      const res = await fetch('/api/account/avatar', {
        method: 'DELETE',
        credentials: 'same-origin',
      });
      const data = (await res.json()) as { profile?: UserProfile; error?: string };
      if (!res.ok || !data.profile) {
        return { ok: false, error: data.error ?? 'Unable to remove avatar.' };
      }
      setProfile(data.profile);
      return { ok: true, message: 'Avatar removed.' };
    } catch {
      return { ok: false, error: 'Network error while removing avatar.' };
    }
  }, []);

  const value = React.useMemo<AuthContextValue>(
    () => ({
      user,
      session,
      profile,
      authLoading,
      supabaseConfigured,
      signIn,
      signUp,
      signOut,
      requestPasswordReset,
      updatePassword,
      updateProfile,
      uploadAvatar,
      removeAvatar,
      refreshProfile: fetchProfile,
    }),
    [
      user,
      session,
      profile,
      authLoading,
      supabaseConfigured,
      signIn,
      signUp,
      signOut,
      requestPasswordReset,
      updatePassword,
      updateProfile,
      uploadAvatar,
      removeAvatar,
      fetchProfile,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = React.useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
