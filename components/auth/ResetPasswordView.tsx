'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { AlertCircle, CheckCircle2, KeyRound } from 'lucide-react';
import { useAuth } from '@/components/providers/AuthProvider';
import { getAuthQueryErrorMessage } from '@/lib/supabase/auth-errors';
import { validateNewPassword } from '@/lib/auth/validation';
import { Button, ButtonLink, Card, Input } from '@/components/ui';

export default function ResetPasswordView({
  initialError = null,
}: {
  initialError?: string | null;
}) {
  const router = useRouter();
  const { user, supabaseConfigured, updatePassword } = useAuth();
  const [newPassword, setNewPassword] = React.useState('');
  const [confirmPassword, setConfirmPassword] = React.useState('');
  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [success, setSuccess] = React.useState<string | null>(null);
  const redirectTimerRef = React.useRef<number | null>(null);
  const mountedRef = React.useRef(true);

  const queryErrorMessage = React.useMemo(
    () => getAuthQueryErrorMessage(initialError),
    [initialError]
  );

  React.useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      if (redirectTimerRef.current !== null) {
        window.clearTimeout(redirectTimerRef.current);
        redirectTimerRef.current = null;
      }
    };
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setError(null);
    setSuccess(null);

    const passwordCheck = validateNewPassword(newPassword, {
      label: 'New password',
    });
    if (!passwordCheck.ok) {
      setError(passwordCheck.error);
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    const result = await updatePassword(passwordCheck.value);
    if (!mountedRef.current) return;
    setSubmitting(false);

    if (!result.ok) {
      setError(result.error ?? 'Unable to update password.');
      return;
    }

    setSuccess(result.message ?? 'Password updated.');
    if (redirectTimerRef.current !== null) {
      window.clearTimeout(redirectTimerRef.current);
    }
    redirectTimerRef.current = window.setTimeout(() => {
      if (mountedRef.current) {
        router.replace('/settings');
      }
    }, 1200);
  };

  return (
    <div className="relative mx-auto max-w-xl px-4 py-10 sm:px-6 lg:py-14">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
      >
        <div className="abyss-grid-lines absolute inset-0 opacity-50" />
        <div className="abyss-animate-glow absolute top-0 left-1/2 h-72 w-[480px] max-w-full -translate-x-1/2 rounded-full bg-[#e3a64b]/20 blur-[110px]" />
        <div className="absolute right-0 bottom-8 h-48 w-48 rounded-full bg-[#62c7d6]/10 blur-[90px]" />
      </div>

      <div className="mb-7 text-center">
        <span className="abyss-liquid mx-auto flex h-12 w-12 items-center justify-center rounded-[3px] text-white">
          <KeyRound className="h-5 w-5" aria-hidden="true" />
        </span>
        <p className="abyss-eyebrow mt-4">Account Recovery · Secure Reset</p>
        <h1 className="abyss-hero-title mt-3 text-[clamp(1.75rem,4.5vw,2.5rem)] text-[#f1e9d8]">
          Set a <span className="abyss-gradient-text">New Password</span>
        </h1>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-[#96a1aa]">
          Complete your ABYSS account password recovery.
        </p>
      </div>

      <Card
        variant="elevated"
        className="abyss-border-glow relative overflow-hidden rounded-[4px] p-6 sm:p-8"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 -right-16 h-52 w-52 rounded-full bg-[#e3a64b]/20 blur-[90px]"
        />
        <div className="relative space-y-4">
          {queryErrorMessage && !success && (
            <div
              role="alert"
              data-testid="reset-password-error-alert"
              className="flex items-start gap-2 rounded-[6px] border border-rose-400/35 bg-rose-500/10 p-3.5 text-xs leading-relaxed text-rose-100 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-300" />
              <span>{queryErrorMessage}</span>
            </div>
          )}

          {!supabaseConfigured ? (
            <p className="rounded-[6px] border border-[#e3a64b]/30 bg-[#e3a64b]/[0.07] p-4 text-sm leading-relaxed text-[#f1e9d8]">
              Supabase authentication is not configured in this environment yet.
            </p>
          ) : queryErrorMessage ? (
            <div className="space-y-4 text-sm leading-relaxed text-[#96a1aa]">
              <p>
                This recovery link could not be used. Request a new password reset link
                from your email address.
              </p>
              <ButtonLink href="/auth?mode=reset" variant="outline">
                Request a New Reset Link
              </ButtonLink>
            </div>
          ) : !user ? (
            <div className="space-y-4 text-sm leading-relaxed text-[#96a1aa]">
              <p>
                Open the password recovery link sent to your email address to verify your
                recovery session before choosing a new password. If your link expired or was
                already used, request a new one.
              </p>
              <ButtonLink href="/auth?mode=reset" variant="outline">
                Request a New Reset Link
              </ButtonLink>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              {error && (
                <div
                  role="alert"
                  className="flex items-start gap-2 rounded-[6px] border border-rose-400/35 bg-rose-500/10 p-3.5 text-xs leading-relaxed text-rose-100 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-300" />
                  <span>{error}</span>
                </div>
              )}
              {success && (
                <div
                  role="status"
                  className="flex items-start gap-2 rounded-[6px] border border-[#62c7d6]/35 bg-[#62c7d6]/10 p-3.5 text-xs leading-relaxed text-[#f1e9d8] shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#62c7d6]" />
                  <span>{success}</span>
                </div>
              )}

              <Input
                label="New Password"
                type="password"
                autoComplete="new-password"
                placeholder="At least 8 characters"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
              />
              <Input
                label="Confirm New Password"
                type="password"
                autoComplete="new-password"
                placeholder="Re-enter your new password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
              <Button type="submit" variant="primary" className="w-full" isLoading={submitting}>
                Update Password
              </Button>
            </form>
          )}
        </div>
      </Card>
    </div>
  );
}
