import type { Metadata } from 'next';
import ExplorerLandingView from '@/components/explorer/ExplorerLandingView';
import { getPublicExplorerObjects } from '@/lib/supabase/public-catalog';

export const revalidate = 300;

export const metadata: Metadata = {
  title: 'Cosmic Explorer | ABYSS',
  description:
    'Discover stars, planets, moons, nebulae, galaxies, black holes, and exoplanets with interactive 3D astronomical models and curated dossiers.',
};

export default async function ExplorerPage() {
  const objects = await getPublicExplorerObjects();
  return <ExplorerLandingView objects={objects} />;
}
