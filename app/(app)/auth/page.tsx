import * as React from 'react';
import AuthView from '@/components/auth/AuthView';

export const metadata = {
  title: 'Sign In — ABYSS',
  description:
    'Sign in or create an ABYSS account to sync astronomy lessons, guided journeys, quiz scores, and Abyss AI conversations across devices.',
};

export default function AuthPage() {
  return (
    <React.Suspense
      fallback={
        <div className="mx-auto max-w-xl px-4 py-12 text-center font-mono text-[11px] tracking-[0.18em] text-[#A5A7C4] uppercase">
          Loading authentication view...
        </div>
      }
    >
      <AuthView />
    </React.Suspense>
  );
}
