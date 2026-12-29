'use client';

import * as React from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { getSupabaseBrowserClient } from '@/lib/supabase/client';
import { isSupabaseConfigured, sanitizeRedirectPath, validateAvatarUploadMeta } from '@/lib/supabase/config';
import { getAuthErrorMessage } from '@/lib/supabase/auth-errors';
import { isExpiredSupabaseSession } from '@/lib/supabase/auth-session';
import { validateNewPassword } from '@/lib/auth/validation';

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
  signedIn?: boolean;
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

async function readJsonPayload<T>(res: Response): Promise<T | null> {
  try {
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

function isUserProfile(value: unknown, expectedId: string): value is UserProfile {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
  const record = value as Record<string, unknown>;
  return (
    record.id === expectedId &&
    typeof record.display_name === 'string' &&
    (record.avatar_url === null || typeof record.avatar_url === 'string')
  );
}

const MISSING_SUPABASE_SIGN_IN_ERROR =
  'Supabase is not configured in this environment. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to enable sign-in.';

const MISSING_SUPABASE_SIGN_UP_ERROR =
  'Supabase is not configured in this environment. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to create an account.';

const MISSING_SUPABASE_CONFIG_ERROR =
  'Supabase is not configured in this environment.';

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [supabaseConfigured] = React.useState<boolean>(() => isSupabaseConfigured());
  const [user, setUser] = React.useState<User | null>(null);
  const [session, setSession] = React.useState<Session | null>(null);
  const [profile, setProfile] = React.useState<UserProfile | null>(null);
  const [authLoading, setAuthLoading] = React.useState<boolean>(supabaseConfigured);

  const activeUserIdRef = React.useRef<string | null>(null);
  const profileRequestSeqRef = React.useRef(0);
  // Increments whenever the authenticated identity or session is replaced,
  // cleared, or explicitly re-established. In-flight responses capture this
  // value so a stale 401 or delayed callback cannot clear a newer session.
  const sessionEpochRef = React.useRef(0);

  const clearSessionState = React.useCallback(() => {
    sessionEpochRef.current += 1;
    profileRequestSeqRef.current += 1;
    activeUserIdRef.current = null;
    setUser(null);
    setSession(null);
    setProfile(null);
    setAuthLoading(false);
  }, []);

  const expireLocalSession = React.useCallback(
    async (expectedUserId: string | null, expectedEpoch?: number) => {
      if (
        expectedEpoch !== undefined &&
        sessionEpochRef.current !== expectedEpoch
      ) {
        return;
      }
      // Ignore a delayed expiry from a previous account once a new user is active.
      if (
        expectedUserId &&
        activeUserIdRef.current &&
        activeUserIdRef.current !== expectedUserId
      ) {
        return;
      }
      clearSessionState();
      const supabase = getSupabaseBrowserClient();
      if (!supabase) return;
      try {
        await supabase.auth.signOut({ scope: 'local' });
      } catch {
        // Local React state is already cleared; browser cookies will be overwritten on next auth action.
      }
    },
    [clearSessionState]
  );

  const fetchProfileForUser = React.useCallback(
    async (expectedUserId: string | null): Promise<void> => {
      if (!expectedUserId) return;
      const epochAtStart = sessionEpochRef.current;
      const requestSeq = ++profileRequestSeqRef.current;
      try {
        const res = await fetch('/api/account/profile', {
          method: 'GET',
          credentials: 'same-origin',
          cache: 'no-store',
        });
        if (
          requestSeq !== profileRequestSeqRef.current ||
          sessionEpochRef.current !== epochAtStart ||
          activeUserIdRef.current !== expectedUserId
        ) {
          return;
        }
        if (res.status === 401) {
          await expireLocalSession(expectedUserId, epochAtStart);
          return;
        }
        if (!res.ok) return;
        const data = await readJsonPayload<{ profile?: unknown }>(res);
        if (
          requestSeq !== profileRequestSeqRef.current ||
          sessionEpochRef.current !== epochAtStart ||
          activeUserIdRef.current !== expectedUserId
        ) {
          return;
        }
        if (isUserProfile(data?.profile, expectedUserId)) {
          setProfile(data.profile);
        }
      } catch {
        // Keep current profile state on transient network errors.
      }
    },
    [expireLocalSession]
  );

  const applySession = React.useCallback(
    (
      nextSession: Session | null,
      forceNewEpoch: boolean = false
    ): Promise<number> => {
      const nextUser = nextSession?.user ?? null;
      const nextUserId = nextUser?.id ?? null;
      const changedUser = activeUserIdRef.current !== nextUserId;

      if (changedUser || forceNewEpoch) {
        sessionEpochRef.current += 1;
      }
      const appliedEpoch = sessionEpochRef.current;

      profileRequestSeqRef.current += 1;
      activeUserIdRef.current = nextUserId;
      setSession(nextSession);
      setUser(nextUser);

      if (!nextUserId) {
        setProfile(null);
        return Promise.resolve(appliedEpoch);
      }
      if (changedUser) {
        setProfile(null);
      }
      return fetchProfileForUser(nextUserId).then(() => appliedEpoch);
    },
    [fetchProfileForUser]
  );

  React.useEffect(() => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      // authLoading was initialized from supabaseConfigured, so it is already false here.
      return;
    }

    let mounted = true;

    const restoreSession = async () => {
      const restoreEpoch = sessionEpochRef.current;
      const { data, error } = await supabase.auth.getSession();
      if (!mounted || sessionEpochRef.current !== restoreEpoch) return;
      if (error) {
        await expireLocalSession(null, restoreEpoch);
        return;
      }

      let restoredSession = data.session ?? null;
      if (restoredSession && isExpiredSupabaseSession(restoredSession)) {
        try {
          const { data: refreshed, error: refreshError } =
            await supabase.auth.refreshSession();
          if (!mounted || sessionEpochRef.current !== restoreEpoch) return;
          if (refreshError || !refreshed.session) {
            await expireLocalSession(restoredSession.user.id, restoreEpoch);
            return;
          }
          restoredSession = refreshed.session;
        } catch {
          if (mounted && sessionEpochRef.current === restoreEpoch) {
            await expireLocalSession(restoredSession.user.id, restoreEpoch);
          }
          return;
        }
      }

      await applySession(restoredSession).finally(() => {
        if (mounted) setAuthLoading(false);
      });
    };

    void restoreSession().catch(() => {
      if (mounted) {
        clearSessionState();
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (!mounted) return;
      if (nextSession && isExpiredSupabaseSession(nextSession)) {
        void expireLocalSession(
          nextSession.user.id,
          sessionEpochRef.current
        ).finally(() => {
          if (mounted) setAuthLoading(false);
        });
        return;
      }
      void applySession(nextSession ?? null).finally(() => {
        if (mounted) setAuthLoading(false);
      });
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, [applySession, clearSessionState, expireLocalSession]);

  const signIn = React.useCallback(
    async (email: string, password: string): Promise<AuthActionResult> => {
      const supabase = getSupabaseBrowserClient();
      if (!supabase) {
        return { ok: false, error: MISSING_SUPABASE_SIGN_IN_ERROR };
      }
      try {
        const { data, error } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (error) {
          return {
            ok: false,
            error: getAuthErrorMessage(
              error,
              'Unable to sign in. Check your email and password and try again.'
            ),
          };
        }
        if (!data.session || !data.user) {
          return {
            ok: false,
            error: 'Unable to start an authenticated session. Please try again.',
          };
        }
        const appliedEpoch = await applySession(data.session, true);
        if (
          activeUserIdRef.current !== data.user.id ||
          sessionEpochRef.current !== appliedEpoch
        ) {
          return {
            ok: false,
            error: 'Unable to keep your session active. Please sign in again.',
          };
        }
        return {
          ok: true,
          signedIn: true,
          message: 'Signed in to your ABYSS account.',
        };
      } catch (error) {
        return {
          ok: false,
          error: getAuthErrorMessage(
            error,
            'Network error while signing in. Please try again.'
          ),
        };
      }
    },
    [applySession]
  );

  const signUp = React.useCallback(
    async (
      email: string,
      password: string,
      displayName?: string
    ): Promise<AuthActionResult> => {
      const supabase = getSupabaseBrowserClient();
      if (!supabase) {
        return { ok: false, error: MISSING_SUPABASE_SIGN_UP_ERROR };
      }
      const origin = typeof window !== 'undefined' ? window.location.origin : '';
      const emailRedirectTo = origin
        ? `${origin}/auth/callback?next=${encodeURIComponent(sanitizeRedirectPath('/settings'))}`
        : undefined;

      try {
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
          return {
            ok: false,
            error: getAuthErrorMessage(
              error,
              'Unable to create your account. Please try again.'
            ),
          };
        }
        if (data.session && data.user) {
          const appliedEpoch = await applySession(data.session, true);
          if (
            activeUserIdRef.current !== data.user.id ||
            sessionEpochRef.current !== appliedEpoch
          ) {
            return {
              ok: false,
              error: 'Account created, but the session could not be kept active. Please sign in.',
            };
          }
          return {
            ok: true,
            signedIn: true,
            message: 'Account created and signed in.',
          };
        }
        return {
          ok: true,
          signedIn: false,
          message:
            'Check your email inbox to confirm your ABYSS account before signing in.',
        };
      } catch (error) {
        return {
          ok: false,
          error: getAuthErrorMessage(
            error,
            'Network error while creating your account. Please try again.'
          ),
        };
      }
    },
    [applySession]
  );

  const signOut = React.useCallback(async (): Promise<AuthActionResult> => {
    const supabase = getSupabaseBrowserClient();
    if (!supabase) {
      clearSessionState();
      return { ok: true, message: 'Signed out cleanly.' };
    }

    let signOutError: unknown = null;
    try {
      const { error } = await supabase.auth.signOut();
      signOutError = error;
    } catch (error) {
      signOutError = error;
    }

    if (!signOutError) {
      clearSessionState();
      return { ok: true, message: 'Signed out cleanly.' };
    }

    // If the global revoke fails (for example offline), clear the local browser
    // session so the UI cannot remain stuck in an ambiguous signed-in state.
    try {
      const { error: localError } = await supabase.auth.signOut({ scope: 'local' });
      if (!localError) {
        clearSessionState();
        return { ok: true, message: 'Signed out on this device.' };
      }
    } catch {
      // Fall through to the error result below without inventing success.
    }

    return {
      ok: false,
      error: getAuthErrorMessage(
        signOutError,
        'Unable to sign out right now. Please try again.'
      ),
    };
  }, [clearSessionState]);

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

      try {
        const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
          redirectTo,
        });
        if (error) {
          return {
            ok: false,
            error: getAuthErrorMessage(
              error,
              'Unable to send password reset link. Please try again.'
            ),
          };
        }
        return {
          ok: true,
          message:
            'If an account exists for that email, a password reset link has been sent.',
        };
      } catch (error) {
        return {
          ok: false,
          error: getAuthErrorMessage(
            error,
            'Network error while requesting a password reset. Please try again.'
          ),
        };
      }
    },
    []
  );

  const updatePassword = React.useCallback(
    async (newPassword: string): Promise<AuthActionResult> => {
      const validation = validateNewPassword(newPassword, { label: 'New password' });
      if (!validation.ok) {
        return { ok: false, error: validation.error };
      }
      const expectedUserId = activeUserIdRef.current;
      if (!expectedUserId) {
        return {
          ok: false,
          error:
            'Your password recovery session is missing or has expired. Request a new reset link and try again.',
        };
      }
      const expectedEpoch = sessionEpochRef.current;
      const supabase = getSupabaseBrowserClient();
      if (!supabase) {
        return { ok: false, error: MISSING_SUPABASE_CONFIG_ERROR };
      }
      try {
        const { error } = await supabase.auth.updateUser({ password: newPassword });
        if (
          activeUserIdRef.current !== expectedUserId ||
          sessionEpochRef.current !== expectedEpoch
        ) {
          return {
            ok: false,
            error: 'Your account changed while updating your password. Please try again.',
          };
        }
        if (error) {
          return {
            ok: false,
            error: getAuthErrorMessage(
              error,
              'Unable to update your password. Please try again.'
            ),
          };
        }
        return { ok: true, message: 'Your password has been updated.' };
      } catch (error) {
        return {
          ok: false,
          error: getAuthErrorMessage(
            error,
            'Network error while updating your password. Please try again.'
          ),
        };
      }
    },
    []
  );

  const updateProfile = React.useCallback(
    async (patch: {
      display_name?: string;
      avatar_url?: string | null;
    }): Promise<AuthActionResult> => {
      const expectedUserId = activeUserIdRef.current;
      if (!expectedUserId) {
        return { ok: false, error: 'Sign in to update your profile.' };
      }
      const expectedEpoch = sessionEpochRef.current;
      const isStale = () =>
        activeUserIdRef.current !== expectedUserId ||
        sessionEpochRef.current !== expectedEpoch;
      try {
        const res = await fetch('/api/account/profile', {
          method: 'PATCH',
          credentials: 'same-origin',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(patch),
        });
        if (isStale()) {
          return {
            ok: false,
            error: 'Your account changed while saving. Please try again.',
          };
        }
        if (res.status === 401) {
          await expireLocalSession(expectedUserId, expectedEpoch);
          return { ok: false, error: 'Your session has expired. Please sign in again.' };
        }
        const data = await readJsonPayload<{ profile?: unknown; error?: unknown }>(res);
        if (isStale()) {
          return {
            ok: false,
            error: 'Your account changed while saving. Please try again.',
          };
        }
        const profileData = data?.profile;
        if (!res.ok || !isUserProfile(profileData, expectedUserId)) {
          return {
            ok: false,
            error:
              typeof data?.error === 'string' && data.error
                ? data.error
                : 'Unable to update profile.',
          };
        }
        // Invalidate any older profile GET that might resolve after this save.
        profileRequestSeqRef.current += 1;
        setProfile(profileData);
        return { ok: true, message: 'Profile saved to your ABYSS account.' };
      } catch {
        return { ok: false, error: 'Network error while saving profile.' };
      }
    },
    [expireLocalSession]
  );

  const uploadAvatar = React.useCallback(
    async (file: File): Promise<AuthActionResult> => {
      const expectedUserId = activeUserIdRef.current;
      if (!expectedUserId) {
        return { ok: false, error: 'Sign in to upload an avatar.' };
      }
      const validation = validateAvatarUploadMeta({
        mimeType: file.type,
        sizeBytes: file.size,
      });
      if (!validation.ok) {
        return { ok: false, error: validation.error };
      }
      const expectedEpoch = sessionEpochRef.current;
      const isStale = () =>
        activeUserIdRef.current !== expectedUserId ||
        sessionEpochRef.current !== expectedEpoch;
      try {
        const formData = new FormData();
        formData.append('avatar', file);
        const res = await fetch('/api/account/avatar', {
          method: 'POST',
          credentials: 'same-origin',
          body: formData,
        });
        if (isStale()) {
          return {
            ok: false,
            error: 'Your account changed while uploading. Please try again.',
          };
        }
        if (res.status === 401) {
          await expireLocalSession(expectedUserId, expectedEpoch);
          return { ok: false, error: 'Your session has expired. Please sign in again.' };
        }
        const data = await readJsonPayload<{ profile?: unknown; error?: unknown }>(res);
        if (isStale()) {
          return {
            ok: false,
            error: 'Your account changed while uploading. Please try again.',
          };
        }
        const profileData = data?.profile;
        if (!res.ok || !isUserProfile(profileData, expectedUserId)) {
          return {
            ok: false,
            error:
              typeof data?.error === 'string' && data.error
                ? data.error
                : 'Unable to upload avatar.',
          };
        }
        profileRequestSeqRef.current += 1;
        setProfile(profileData);
        return { ok: true, message: 'Avatar updated.' };
      } catch {
        return { ok: false, error: 'Network error while uploading avatar.' };
      }
    },
    [expireLocalSession]
  );

  const removeAvatar = React.useCallback(async (): Promise<AuthActionResult> => {
    const expectedUserId = activeUserIdRef.current;
    if (!expectedUserId) {
      return { ok: false, error: 'Sign in to remove your avatar.' };
    }
    const expectedEpoch = sessionEpochRef.current;
    const isStale = () =>
      activeUserIdRef.current !== expectedUserId ||
      sessionEpochRef.current !== expectedEpoch;
    try {
      const res = await fetch('/api/account/avatar', {
        method: 'DELETE',
        credentials: 'same-origin',
      });
      if (isStale()) {
        return {
          ok: false,
          error: 'Your account changed while updating. Please try again.',
        };
      }
      if (res.status === 401) {
        await expireLocalSession(expectedUserId, expectedEpoch);
        return { ok: false, error: 'Your session has expired. Please sign in again.' };
      }
      const data = await readJsonPayload<{ profile?: unknown; error?: unknown }>(res);
      if (isStale()) {
        return {
          ok: false,
          error: 'Your account changed while updating. Please try again.',
        };
      }
      const profileData = data?.profile;
      if (!res.ok || !isUserProfile(profileData, expectedUserId)) {
        return {
          ok: false,
          error:
            typeof data?.error === 'string' && data.error
              ? data.error
              : 'Unable to remove avatar.',
        };
      }
      profileRequestSeqRef.current += 1;
      setProfile(profileData);
      return { ok: true, message: 'Avatar removed.' };
    } catch {
      return { ok: false, error: 'Network error while removing avatar.' };
    }
  }, [expireLocalSession]);

  const refreshProfile = React.useCallback(async (): Promise<void> => {
    const userId = activeUserIdRef.current;
    if (userId) {
      await fetchProfileForUser(userId);
    }
  }, [fetchProfileForUser]);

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
      refreshProfile,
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
      refreshProfile,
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
