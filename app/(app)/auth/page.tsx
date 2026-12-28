import AuthView from '@/components/auth/AuthView';

export const metadata = {
  title: 'Sign In — ABYSS',
  description:
    'Sign in or create an ABYSS account to sync astronomy lessons, guided journeys, quiz scores, and Abyss AI conversations across devices.',
};

function firstParam(value: string | string[] | undefined): string | null {
  if (Array.isArray(value)) return value[0] ?? null;
  return value ?? null;
}

export default async function AuthPage({
  searchParams,
}: {
  searchParams: Promise<{
    mode?: string | string[];
    next?: string | string[];
    error?: string | string[];
  }>;
}) {
  // Read query params on the server so the initial HTML contains the real
  // auth view (and its <h1>) rather than a Suspense loading fallback.
  const params = await searchParams;
  const modeParam = firstParam(params.mode);
  const initialMode =
    modeParam === 'signup' || modeParam === 'reset' || modeParam === 'signin'
      ? modeParam
      : 'signin';

  return (
    <AuthView
      initialMode={initialMode}
      initialNext={firstParam(params.next)}
      initialError={firstParam(params.error)}
    />
  );
}
