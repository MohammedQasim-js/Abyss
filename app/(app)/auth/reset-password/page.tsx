import type { Metadata } from 'next';
import ResetPasswordView from '@/components/auth/ResetPasswordView';

export const metadata: Metadata = {
  title: 'Set a New Password — ABYSS',
};

function firstParam(value: string | string[] | undefined): string | null {
  if (Array.isArray(value)) return value[0] ?? null;
  return value ?? null;
}

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{
    error?: string | string[];
    error_code?: string | string[];
  }>;
}) {
  const params = await searchParams;
  const initialError =
    firstParam(params.error) ?? firstParam(params.error_code) ?? null;
  return (
    <ResetPasswordView
      key={initialError ?? 'no-error'}
      initialError={initialError}
    />
  );
}
