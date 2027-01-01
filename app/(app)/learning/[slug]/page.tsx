import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import LessonDetailClient from '@/components/learning/LessonDetailClient';
import { ASTRONOMY_LESSONS } from '@/lib/data/curriculum';
import {
  getPublicLessonBySlug,
  getPublicLessons,
} from '@/lib/supabase/public-catalog';

export const revalidate = 300;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const lesson = await getPublicLessonBySlug(slug);
  return { title: lesson ? `${lesson.title} — Learning Hub | ABYSS` : 'Lesson Not Found | ABYSS' };
}

export function generateStaticParams() {
  return ASTRONOMY_LESSONS.map((lesson) => ({ slug: lesson.id }));
}

export default async function LessonDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [lesson, lessons] = await Promise.all([
    getPublicLessonBySlug(slug),
    getPublicLessons(),
  ]);
  if (!lesson) {
    notFound();
  }
  return <LessonDetailClient lesson={lesson} lessons={lessons} />;
}
