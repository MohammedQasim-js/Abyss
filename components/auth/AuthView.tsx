'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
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
import { getAuthQueryErrorMessage } from '@/lib/supabase/auth-errors';
import {
  validateEmailAddress,
  validateNewPassword,
  validateSignInPassword,
} from '@/lib/auth/validation';
import { Button, ButtonLink, Card, Input, Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui';
import { Reveal } from '@/components/motion/Reveal';

type AuthMode = 'signin' | 'signup' | 'reset';

export default function AuthView({
  initialMode = 'signin',
  initialNext = null,
  initialError = null,
}: {
  initialMode?: AuthMode;
  initialNext?: string | null;
  initialError?: string | null;
}) {
  const router = useRouter();
  const { user, supabaseConfigured, signIn, signUp, requestPasswordReset } = useAuth();

  const nextPath = sanitizeRedirectPath(initialNext, '/settings');
  const queryError = initialError;

  const [mode, setMode] = React.useState<AuthMode>(initialMode);

  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [displayName, setDisplayName] = React.useState('');
  const [submitting, setSubmitting] = React.useState(false);
  const [errorMessage, setErrorMessage] = React.useState<string | null>(() =>
    getAuthQueryErrorMessage(queryError)
  );
  const [successMessage, setSuccessMessage] = React.useState<string | null>(null);

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setErrorMessage(null);
    setSuccessMessage(null);

    const emailCheck = validateEmailAddress(email);
    if (!emailCheck.ok) {
      setErrorMessage(emailCheck.error);
      return;
    }
    const passwordCheck = validateSignInPassword(password);
    if (!passwordCheck.ok) {
      setErrorMessage(passwordCheck.error);
      return;
    }

    setSubmitting(true);
    const result = await signIn(emailCheck.value, passwordCheck.value);
    setSubmitting(false);

    if (!result.ok) {
      setErrorMessage(result.error ?? 'Unable to sign in.');
      return;
    }
    router.push(nextPath);
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setErrorMessage(null);
    setSuccessMessage(null);

    const emailCheck = validateEmailAddress(email);
    if (!emailCheck.ok) {
      setErrorMessage(emailCheck.error);
      return;
    }
    const passwordCheck = validateNewPassword(password, { label: 'Password' });
    if (!passwordCheck.ok) {
      setErrorMessage(passwordCheck.error);
      return;
    }

    setSubmitting(true);
    const result = await signUp(emailCheck.value, passwordCheck.value, displayName);
    setSubmitting(false);

    if (!result.ok) {
      setErrorMessage(result.error ?? 'Unable to create account.');
      return;
    }
    setSuccessMessage(result.message ?? 'Account created.');
    if (result.signedIn) {
      router.push(nextPath);
    }
  };

  const handleResetRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setErrorMessage(null);
    setSuccessMessage(null);

    const emailCheck = validateEmailAddress(email);
    if (!emailCheck.ok) {
      setErrorMessage(emailCheck.error);
      return;
    }

    setSubmitting(true);
    const result = await requestPasswordReset(emailCheck.value);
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
      <div className="relative mx-auto max-w-xl px-4 py-12 sm:px-6">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
        >
          <div className="abyss-animate-glow absolute top-0 left-1/2 h-72 w-[460px] max-w-full -translate-x-1/2 rounded-full bg-[#e3a64b]/20 blur-[110px]" />
          <div className="absolute right-0 bottom-6 h-48 w-48 rounded-full bg-[#62c7d6]/10 blur-[90px]" />
        </div>

        <Card
          variant="elevated"
          className="abyss-border-glow relative overflow-hidden rounded-[4px] p-6 sm:p-8"
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-20 -right-16 h-56 w-56 rounded-full bg-[#e3a64b]/20 blur-[90px]"
          />
          <div className="relative space-y-5">
            <div className="flex items-center gap-4">
              <span className="abyss-liquid flex h-12 w-12 shrink-0 items-center justify-center rounded-[6px] text-white">
                <ShieldCheck className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="abyss-eyebrow">Authenticated Session</p>
                <h1 className="mt-1.5 font-display text-xl font-semibold tracking-tight text-[#f1e9d8]">
                  Signed In to ABYSS
                </h1>
                <p className="mt-0.5 truncate font-mono text-[11px] text-[#62c7d6]">
                  {user.email}
                </p>
              </div>
            </div>

            {errorMessage && (
              <div
                role="alert"
                data-testid="auth-error-alert"
                className="flex items-start gap-2.5 rounded-[6px] border border-rose-400/35 bg-rose-500/10 p-3.5 text-xs leading-relaxed text-rose-100 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] backdrop-blur-md"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-300" aria-hidden="true" />
                <span>{errorMessage}</span>
              </div>
            )}

            <p className="text-sm leading-relaxed text-[#96a1aa]">
              Your observatory progress, completed lessons, guided journeys, quiz history, and
              preferences sync securely across devices.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <ButtonLink href="/settings" variant="primary">
                <span>Open Account &amp; Settings</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </ButtonLink>
              <ButtonLink href="/progress" variant="outline">
                View My Progress
              </ButtonLink>
            </div>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="relative mx-auto max-w-2xl px-4 py-10 sm:px-6 lg:py-16">
      {/* Ambient observatory entry glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
      >
        <div className="abyss-grid-lines absolute inset-0 opacity-60" />
        <div className="abyss-animate-glow absolute top-0 left-1/2 h-80 w-[540px] max-w-full -translate-x-1/2 rounded-full bg-[#e3a64b]/22 blur-[110px]" />
        <div className="absolute right-0 bottom-10 h-56 w-56 rounded-full bg-[#62c7d6]/12 blur-[90px]" />
      </div>

      <div className="mb-8 text-center">
        <Reveal>
          <span className="abyss-liquid mx-auto flex h-14 w-14 items-center justify-center rounded-[4px] text-white">
            <Orbit className="h-6 w-6" aria-hidden="true" />
          </span>
        </Reveal>
        <Reveal delay={0.06}>
          <p className="abyss-eyebrow mt-5">ABYSS Digital Observatory · Member Access</p>
          <h1 className="abyss-hero-title mt-3 text-[clamp(2rem,5vw,3.25rem)] text-[#f1e9d8]">
            ABYSS Observatory{' '}
            <span className="abyss-gradient-text block pb-1">Account</span>
          </h1>
          <p className="mx-auto mt-4 max-w-lg text-sm leading-relaxed text-[#96a1aa] sm:text-[15px]">
            Sign in to sync completed lessons, guided journeys, quiz scores, bookmarks, and saved
            Abyss AI conversations across devices.
          </p>
        </Reveal>
      </div>

      {!supabaseConfigured && (
        <div
          data-testid="supabase-unconfigured-notice"
          className="mb-6 rounded-[6px] border border-[#e3a64b]/30 bg-[#e3a64b]/[0.07] p-4 text-xs leading-relaxed text-[#f1e9d8] shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] backdrop-blur-md"
        >
          <div className="flex items-start gap-2.5">
            <KeyRound
              className="mt-0.5 h-4 w-4 shrink-0 text-[#e3a64b]"
              aria-hidden="true"
            />
            <div className="space-y-1">
              <p className="font-semibold text-[#f1e9d8]">
                Supabase Cloud Auth Not Connected Yet
              </p>
              <p className="text-[#96a1aa]">
                Set <code className="font-mono text-[#e3a64b]">NEXT_PUBLIC_SUPABASE_URL</code>,{' '}
                <code className="font-mono text-[#e3a64b]">NEXT_PUBLIC_SUPABASE_ANON_KEY</code>,
                and server-only{' '}
                <code className="font-mono text-[#e3a64b]">SUPABASE_SERVICE_ROLE_KEY</code> in your
                environment and apply the SQL migrations in{' '}
                <code className="font-mono text-[#62c7d6]">supabase/migrations/</code> to enable
                live cloud accounts.
              </p>
              <p className="text-[#96a1aa]">
                You can continue exploring all modules right now as a guest with local browser
                persistence.
              </p>
            </div>
          </div>
        </div>
      )}

      <Card
        variant="elevated"
        className="abyss-border-glow relative overflow-hidden rounded-[4px] p-6 sm:p-8"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 -left-20 h-56 w-56 rounded-full bg-[#e3a64b]/20 blur-[90px]"
        />
        <div className="relative">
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
              className="mt-4 flex items-start gap-2.5 rounded-[6px] border border-rose-400/35 bg-rose-500/10 p-3.5 text-xs leading-relaxed text-rose-100 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] backdrop-blur-md"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-300" aria-hidden="true" />
              <span>{errorMessage}</span>
            </div>
          )}

          {successMessage && (
            <div
              role="status"
              data-testid="auth-success-alert"
              className="mt-4 flex items-start gap-2.5 rounded-[6px] border border-[#62c7d6]/35 bg-[#62c7d6]/10 p-3.5 text-xs leading-relaxed text-[#f1e9d8] shadow-[inset_0_1px_0_rgba(255,255,255,0.06)] backdrop-blur-md"
            >
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#62c7d6]" aria-hidden="true" />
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

        <div className="mt-7 flex flex-wrap items-center justify-between gap-2.5 border-t border-[#96a1aa]/12 pt-5 text-xs text-[#96a1aa]">
          <span>No account required to explore ABYSS.</span>
          <Link
            href="/app"
            className="abyss-pill inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium text-[#8ad6e2] transition-colors hover:border-[#62c7d6]/45 hover:text-[#f1e9d8]"
          >
            <span>Continue exploring as guest</span>
            <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
        </div>
      </Card>
    </div>
  );
}
