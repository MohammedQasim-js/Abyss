'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { AlertCircle, CheckCircle2, KeyRound } from 'lucide-react';
import { useAuth } from '@/components/providers/AuthProvider';
import { Button, Card, Input } from '@/components/ui';

export default function ResetPasswordPage() {
  const router = useRouter();
  const { user, supabaseConfigured, updatePassword } = useAuth();
  const [newPassword, setNewPassword] = React.useState('');
  const [confirmPassword, setConfirmPassword] = React.useState('');
  const [submitting, setSubmitting] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [success, setSuccess] = React.useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (newPassword.length < 8) {
      setError('New password must be at least 8 characters long.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    const result = await updatePassword(newPassword);
    setSubmitting(false);

    if (!result.ok) {
      setError(result.error ?? 'Unable to update password.');
      return;
    }

    setSuccess(result.message ?? 'Password updated.');
    window.setTimeout(() => {
      router.push('/settings');
    }, 1200);
  };

  return (
    <div className="mx-auto max-w-lg px-4 py-10 sm:px-6">
      <Card className="space-y-5 p-6 sm:p-8">
        <div className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#6D4AFF]/40 bg-[#6D4AFF]/15 text-[#A78BFA]">
            <KeyRound className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h1 className="font-display text-xl font-semibold text-[#F5F4FF]">
              Set a New Password
            </h1>
            <p className="text-xs text-[#A5A7C4]">
              Complete your ABYSS account password recovery.
            </p>
          </div>
        </div>

        {!supabaseConfigured ? (
          <p className="text-sm text-[#A5A7C4]">
            Supabase authentication is not configured in this environment yet.
          </p>
        ) : !user ? (
          <div className="space-y-3 text-sm text-[#A5A7C4]">
            <p>
              Open the password recovery link sent to your email address to verify your recovery
              session before choosing a new password.
            </p>
            <Link href="/auth?mode=reset">
              <Button variant="outline">Request a New Reset Link</Button>
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            {error && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-lg border border-rose-400/35 bg-rose-500/10 p-3 text-xs text-rose-100"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-300" />
                <span>{error}</span>
              </div>
            )}
            {success && (
              <div
                role="status"
                className="flex items-start gap-2 rounded-lg border border-[#50C6E8]/35 bg-[#50C6E8]/10 p-3 text-xs text-[#F5F4FF]"
              >
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#50C6E8]" />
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
      </Card>
    </div>
  );
}
