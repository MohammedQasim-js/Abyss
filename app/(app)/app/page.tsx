import type { Metadata } from 'next';
import OverviewDashboard from '@/components/overview/OverviewDashboard';

export const metadata: Metadata = {
  title: 'Observatory Overview — ABYSS',
};

export default function ObservatoryOverviewPage() {
  return <OverviewDashboard />;
}
