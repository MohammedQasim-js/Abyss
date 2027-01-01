import type { Metadata } from 'next';
import PhysicsLabPageClient from '@/components/physics/PhysicsLabPageClient';

export const metadata: Metadata = {
  title: 'Physics Lab — ABYSS',
};

export default async function PhysicsLabPage({
  searchParams,
}: {
  searchParams: Promise<{ lab?: string | string[]; preset?: string | string[] }>;
}) {
  // Read the query on the server so the first HTML response already contains
  // the active lab (and its <h1>) instead of a client-only Suspense fallback.
  const params = await searchParams;
  const lab = Array.isArray(params.lab) ? params.lab[0] : (params.lab ?? null);
  const preset = Array.isArray(params.preset) ? params.preset[0] : (params.preset ?? null);

  return <PhysicsLabPageClient initialLab={lab} initialPreset={preset} />;
}
