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
    <div className="relative mx-auto max-w-xl px-4 py-10 sm:px-6 lg:py-14">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
      >
        <div className="abyss-grid-lines absolute inset-0 opacity-50" />
        <div className="abyss-animate-glow absolute top-0 left-1/2 h-72 w-[480px] max-w-full -translate-x-1/2 rounded-full bg-[#6D4AFF]/20 blur-[110px]" />
        <div className="absolute right-0 bottom-8 h-48 w-48 rounded-full bg-[#50C6E8]/10 blur-[90px]" />
      </div>

      <div className="mb-7 text-center">
        <span className="abyss-liquid mx-auto flex h-12 w-12 items-center justify-center rounded-[16px] text-white">
          <KeyRound className="h-5 w-5" aria-hidden="true" />
        </span>
        <p className="abyss-eyebrow mt-4">Account Recovery · Secure Reset</p>
        <h1 className="abyss-hero-title mt-3 text-[clamp(1.75rem,4.5vw,2.5rem)] text-[#F5F4FF]">
          Set a <span className="abyss-gradient-text">New Password</span>
        </h1>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-[#A5A7C4]">
          Complete your ABYSS account password recovery.
        </p>
      </div>

      <Card
        variant="elevated"
        className="abyss-border-glow relative overflow-hidden rounded-[28px] p-6 sm:p-8"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 -right-16 h-52 w-52 rounded-full bg-[#6D4AFF]/20 blur-[90px]"
        />
        <div className="relative">
        {!supabaseConfigured ? (
          <p className="rounded-2xl border border-[#E5A952]/30 bg-[#E5A952]/[0.07] p-4 text-sm leading-relaxed text-[#F5F4FF]">
            Supabase authentication is not configured in this environment yet.
          </p>
        ) : !user ? (
          <div className="space-y-4 text-sm leading-relaxed text-[#A5A7C4]">
            <p>
              Open the password recovery link sent to your email address to verify your recovery
              session before choosing a new password.
            </p>
            <Link href="/auth?mode=reset" className="inline-flex">
              <Button variant="outline">Request a New Reset Link</Button>
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4" noValidate>
            {error && (
              <div
                role="alert"
                className="flex items-start gap-2 rounded-2xl border border-rose-400/35 bg-rose-500/10 p-3.5 text-xs leading-relaxed text-rose-100 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-300" />
                <span>{error}</span>
              </div>
            )}
            {success && (
              <div
                role="status"
                className="flex items-start gap-2 rounded-2xl border border-[#50C6E8]/35 bg-[#50C6E8]/10 p-3.5 text-xs leading-relaxed text-[#F5F4FF] shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]"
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
        </div>
      </Card>
    </div>
  );
}
