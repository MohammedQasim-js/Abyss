import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import CelestialDossierView from '@/components/explorer/CelestialDossierView';
import { ALL_DOSSIER_OBJECTS } from '@/lib/data/explorer-objects';
import {
  getPublicExplorerObjectBySlug,
  getPublicExplorerObjects,
} from '@/lib/supabase/public-catalog';

export const revalidate = 300;

export function generateStaticParams() {
  return ALL_DOSSIER_OBJECTS.map((item) => ({ slug: item.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const object = await getPublicExplorerObjectBySlug(slug);
  if (!object) {
    return { title: 'Celestial Object Not Found | ABYSS' };
  }
  return {
    title: `${object.name} — Cosmic Explorer | ABYSS`,
    description: object.shortDescription,
  };
}

export default async function CelestialDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [object, allObjects] = await Promise.all([
    getPublicExplorerObjectBySlug(slug),
    getPublicExplorerObjects(),
  ]);

  if (!object) {
    notFound();
  }

  return <CelestialDossierView object={object} allObjects={allObjects} />;
}
