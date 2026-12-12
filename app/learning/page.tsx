import LearningCatalogueClient from '@/components/learning/LearningCatalogueClient';
import { getPublicLessons } from '@/lib/supabase/public-catalog';

export const revalidate = 300;

export default async function LearningPage() {
  const lessons = await getPublicLessons();
  return <LearningCatalogueClient lessons={lessons} />;
}
