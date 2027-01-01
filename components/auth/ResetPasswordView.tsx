'use client';

import * as React from 'react';
import { useRouter } from 'next/navigation';
import { AlertCircle, CheckCircle2, KeyRound } from 'lucide-react';
import { useAuth } from '@/components/providers/AuthProvider';
import { getAuthQueryErrorMessage } from '@/lib/supabase/auth-errors';
import { validateNewPassword } from '@/lib/auth/validation';
import { Button, ButtonLink, Input } from '@/components/ui';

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
    <div className="mx-auto max-w-xl px-4 py-10 sm:px-6 lg:py-14">
      <div className="mb-7 text-center">
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-[2px] border border-[#E3A64B]/35 bg-[#E3A64B]/10 text-[#E8BE7E]">
          <KeyRound className="h-5 w-5" aria-hidden="true" />
        </span>
        <p className="atlas-kicker mt-4">Account Recovery · Secure Reset</p>
        <h1 className="mt-3 font-display text-[clamp(1.75rem,4.5vw,2.5rem)] leading-[1.06] font-normal tracking-[-0.02em] text-[#F1E9D8]">
          Set a <span className="text-[#E3A64B]">New Password</span>
        </h1>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-[#96A1AA]">
          Complete your ABYSS account password recovery.
        </p>
      </div>

      <div className="atlas-panel relative overflow-hidden p-6 sm:p-8">
        <div className="relative space-y-4">
          {queryErrorMessage && !success && (
            <div
              role="alert"
              data-testid="reset-password-error-alert"
              className="flex items-start gap-2 rounded-[2px] border border-[#E0797B]/35 bg-[#E0797B]/10 p-3.5 text-xs leading-relaxed text-[#F1E9D8]"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#E0797B]" />
              <span>{queryErrorMessage}</span>
            </div>
          )}

          {!supabaseConfigured ? (
            <p className="rounded-[2px] border border-[#E3A64B]/30 bg-[#E3A64B]/[0.07] p-4 text-sm leading-relaxed text-[#F1E9D8]">
              Supabase authentication is not configured in this environment yet.
            </p>
          ) : queryErrorMessage ? (
            <div className="space-y-4 text-sm leading-relaxed text-[#96A1AA]">
              <p>
                This recovery link could not be used. Request a new password reset link
                from your email address.
              </p>
              <ButtonLink href="/auth?mode=reset" variant="outline">
                Request a New Reset Link
              </ButtonLink>
            </div>
          ) : !user ? (
            <div className="space-y-4 text-sm leading-relaxed text-[#96A1AA]">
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
                  id="reset-password-error"
                  role="alert"
                  className="flex items-start gap-2 rounded-[2px] border border-[#E0797B]/35 bg-[#E0797B]/10 p-3.5 text-xs leading-relaxed text-[#F1E9D8]"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#E0797B]" />
                  <span>{error}</span>
                </div>
              )}
              {success && (
                <div
                  role="status"
                  className="flex items-start gap-2 rounded-[2px] border border-[#7FC8A4]/35 bg-[#7FC8A4]/10 p-3.5 text-xs leading-relaxed text-[#F1E9D8]"
                >
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#7FC8A4]" />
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
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? 'reset-password-error' : undefined}
                required
              />
              <Input
                label="Confirm New Password"
                type="password"
                autoComplete="new-password"
                placeholder="Re-enter your new password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? 'reset-password-error' : undefined}
                required
              />
              <Button type="submit" variant="primary" className="w-full" isLoading={submitting}>
                Update Password
              </Button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
