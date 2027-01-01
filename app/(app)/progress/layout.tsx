import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'My Progress — ABYSS',
};

export default function ProgressLayout({ children }: { children: React.ReactNode }) {
  return children;
}
