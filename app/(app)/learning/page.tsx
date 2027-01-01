import type { Metadata } from 'next';
import LearningCatalogueClient from '@/components/learning/LearningCatalogueClient';
import { getPublicLessons } from '@/lib/supabase/public-catalog';

export const revalidate = 300;

export const metadata: Metadata = {
  title: 'Learning Hub — ABYSS',
};

export default async function LearningPage() {
  const lessons = await getPublicLessons();
  return <LearningCatalogueClient lessons={lessons} />;
}
