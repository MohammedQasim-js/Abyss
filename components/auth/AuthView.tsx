'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  AlertCircle,
  ArrowRight,
  CheckCircle2,
  KeyRound,
  Lock,
  Mail,
  Orbit,
  ShieldCheck,
  UserPlus,
} from 'lucide-react';
import { useAuth } from '@/components/providers/AuthProvider';
import { sanitizeRedirectPath } from '@/lib/supabase/config';
import { Button, Card, Input, Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui';

type AuthMode = 'signin' | 'signup' | 'reset';

export default function AuthView({ initialMode = 'signin' }: { initialMode?: AuthMode }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, supabaseConfigured, signIn, signUp, requestPasswordReset } = useAuth();

  const nextPath = sanitizeRedirectPath(searchParams.get('next'), '/settings');
  const queryError = searchParams.get('error');

  const [mode, setMode] = React.useState<AuthMode>(() => {
    const paramMode = searchParams.get('mode');
    if (paramMode === 'signup' || paramMode === 'reset' || paramMode === 'signin') {
      return paramMode;
    }
    return initialMode;
  });

  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [displayName, setDisplayName] = React.useState('');
  const [submitting, setSubmitting] = React.useState(false);
  const [errorMessage, setErrorMessage] = React.useState<string | null>(() => {
    if (queryError === 'callback_failed') {
      return 'We could not complete your authentication callback. Please try signing in again.';
    }
    if (queryError === 'not_configured') {
      return 'Supabase environment variables are not configured yet in this deployment.';
    }
    return null;
  });
  const [successMessage, setSuccessMessage] = React.useState<string | null>(null);

  const validateEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    if (!validateEmail(email)) {
      setErrorMessage('Enter a valid email address.');
      return;
    }
    if (password.length < 6) {
      setErrorMessage('Password must be at least 6 characters.');
      return;
    }

    setSubmitting(true);
    const result = await signIn(email, password);
    setSubmitting(false);

    if (!result.ok) {
      setErrorMessage(result.error ?? 'Unable to sign in.');
      return;
    }
    router.push(nextPath);
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    if (!validateEmail(email)) {
      setErrorMessage('Enter a valid email address.');
      return;
    }
    if (password.length < 8) {
      setErrorMessage('Choose a password with at least 8 characters.');
      return;
    }

    setSubmitting(true);
    const result = await signUp(email, password, displayName);
    setSubmitting(false);

    if (!result.ok) {
      setErrorMessage(result.error ?? 'Unable to create account.');
      return;
    }
    setSuccessMessage(result.message ?? 'Account created.');
    if (result.message?.includes('signed in')) {
      router.push(nextPath);
    }
  };

  const handleResetRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    if (!validateEmail(email)) {
      setErrorMessage('Enter the email address associated with your account.');
      return;
    }

    setSubmitting(true);
    const result = await requestPasswordReset(email);
    setSubmitting(false);

    if (!result.ok) {
      setErrorMessage(result.error ?? 'Unable to send password reset link.');
      return;
    }
    setSuccessMessage(
      result.message ?? 'Password reset link sent if an account exists for that email.'
    );
  };

  if (user) {
    return (
      <div className="mx-auto max-w-lg px-4 py-12 sm:px-6">
        <Card className="space-y-5 p-6 sm:p-8">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#50C6E8]/40 bg-[#50C6E8]/15 text-[#50C6E8]">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h1 className="font-display text-xl font-semibold text-[#F5F4FF]">
                Signed In to ABYSS
              </h1>
              <p className="text-xs text-[#A5A7C4]">{user.email}</p>
            </div>
          </div>

          <p className="text-sm leading-relaxed text-[#A5A7C4]">
            Your observatory progress, completed lessons, guided journeys, quiz history, and
            preferences sync securely across devices.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link href="/settings">
              <Button variant="primary">
                <span>Open Account &amp; Settings</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            </Link>
            <Link href="/progress">
              <Button variant="outline">View My Progress</Button>
            </Link>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-xl px-4 py-8 sm:px-6 lg:py-12">
      <div className="mb-6 space-y-2 text-center">
        <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl border border-[#6D4AFF]/45 bg-[#6D4AFF]/15 text-[#A78BFA]">
          <Orbit className="h-5 w-5" aria-hidden="true" />
        </div>
        <h1 className="font-display text-2xl font-bold tracking-tight text-[#F5F4FF] sm:text-3xl">
          ABYSS Observatory Account
        </h1>
        <p className="mx-auto max-w-md text-sm leading-relaxed text-[#A5A7C4]">
          Sign in to sync completed lessons, guided journeys, quiz scores, bookmarks, and saved
          Abyss AI conversations across devices.
        </p>
      </div>

      {!supabaseConfigured && (
        <div
          data-testid="supabase-unconfigured-notice"
          className="mb-6 rounded-xl border border-[#E5A952]/35 bg-[#E5A952]/10 p-4 text-xs leading-relaxed text-[#F5F4FF]"
        >
          <div className="flex items-start gap-2.5">
            <KeyRound
              className="mt-0.5 h-4 w-4 shrink-0 text-[#E5A952]"
              aria-hidden="true"
            />
            <div className="space-y-1">
              <p className="font-semibold text-[#F5F4FF]">
                Supabase Cloud Auth Not Connected Yet
              </p>
              <p className="text-[#A5A7C4]">
                Set <code className="font-mono text-[#E5A952]">NEXT_PUBLIC_SUPABASE_URL</code>,{' '}
                <code className="font-mono text-[#E5A952]">NEXT_PUBLIC_SUPABASE_ANON_KEY</code>,
                and server-only{' '}
                <code className="font-mono text-[#E5A952]">SUPABASE_SERVICE_ROLE_KEY</code> in your
                environment and apply the SQL migrations in{' '}
                <code className="font-mono text-[#50C6E8]">supabase/migrations/</code> to enable
                live cloud accounts.
              </p>
              <p className="text-[#A5A7C4]">
                You can continue exploring all modules right now as a guest with local browser
                persistence.
              </p>
            </div>
          </div>
        </div>
      )}

      <Card className="p-6 sm:p-7">
        <Tabs
          value={mode}
          onValueChange={(next) => {
            setMode(next as AuthMode);
            setErrorMessage(null);
            setSuccessMessage(null);
          }}
        >
          <TabsList label="Account authentication options" className="w-full justify-between">
            <TabsTrigger value="signin" className="flex-1 justify-center">
              Sign In
            </TabsTrigger>
            <TabsTrigger value="signup" className="flex-1 justify-center">
              Create Account
            </TabsTrigger>
            <TabsTrigger value="reset" className="flex-1 justify-center">
              Reset Password
            </TabsTrigger>
          </TabsList>

          {errorMessage && (
            <div
              role="alert"
              data-testid="auth-error-alert"
              className="mt-4 flex items-start gap-2.5 rounded-lg border border-rose-400/35 bg-rose-500/10 p-3.5 text-xs leading-relaxed text-rose-100"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-300" aria-hidden="true" />
              <span>{errorMessage}</span>
            </div>
          )}

          {successMessage && (
            <div
              role="status"
              data-testid="auth-success-alert"
              className="mt-4 flex items-start gap-2.5 rounded-lg border border-[#50C6E8]/35 bg-[#50C6E8]/10 p-3.5 text-xs leading-relaxed text-[#F5F4FF]"
            >
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#50C6E8]" aria-hidden="true" />
              <span>{successMessage}</span>
            </div>
          )}

          <TabsContent value="signin" className="mt-5">
            <form onSubmit={handleSignIn} className="space-y-4" noValidate>
              <Input
                label="Email Address"
                type="email"
                autoComplete="email"
                placeholder="observer@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              <Input
                label="Password"
                type="password"
                autoComplete="current-password"
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <Button
                type="submit"
                variant="primary"
                className="w-full"
                isLoading={submitting}
              >
                <Lock className="h-4 w-4" aria-hidden="true" />
                <span>Sign In</span>
              </Button>
            </form>
          </TabsContent>

          <TabsContent value="signup" className="mt-5">
            <form onSubmit={handleSignUp} className="space-y-4" noValidate>
              <Input
                label="Display Name (optional)"
                type="text"
                autoComplete="name"
                placeholder="e.g. Dr. Elena Vance"
                maxLength={60}
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
              />
              <Input
                label="Email Address"
                type="email"
                autoComplete="email"
                placeholder="observer@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              <Input
                label="Password"
                type="password"
                autoComplete="new-password"
                placeholder="At least 8 characters"
                helperText="Use at least 8 characters. Your guest progress can be migrated after signing in."
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
              <Button
                type="submit"
                variant="primary"
                className="w-full"
                isLoading={submitting}
              >
                <UserPlus className="h-4 w-4" aria-hidden="true" />
                <span>Create Free Account</span>
              </Button>
            </form>
          </TabsContent>

          <TabsContent value="reset" className="mt-5">
            <form onSubmit={handleResetRequest} className="space-y-4" noValidate>
              <Input
                label="Account Email"
                type="email"
                autoComplete="email"
                placeholder="observer@example.com"
                helperText="We will email you a secure password recovery link."
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
              <Button
                type="submit"
                variant="primary"
                className="w-full"
                isLoading={submitting}
              >
                <Mail className="h-4 w-4" aria-hidden="true" />
                <span>Send Reset Link</span>
              </Button>
            </form>
          </TabsContent>
        </Tabs>

        <div className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t border-[#A5A7C4]/14 pt-4 text-xs text-[#A5A7C4]">
          <span>No account required to explore ABYSS.</span>
          <Link
            href="/"
            className="inline-flex items-center gap-1 font-medium text-[#50C6E8] transition-colors hover:text-[#F5F4FF]"
          >
            <span>Continue exploring as guest</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </Card>
    </div>
  );
}
