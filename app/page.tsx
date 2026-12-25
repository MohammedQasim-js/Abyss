import type { Metadata } from 'next';
import LandingHeader from '@/components/landing/LandingHeader';
import LandingFooter from '@/components/landing/LandingFooter';
import HeroSection from '@/components/landing/HeroSection';
import ScaleSection from '@/components/landing/ScaleSection';
import ProblemSection from '@/components/landing/ProblemSection';
import ModulesSection from '@/components/landing/ModulesSection';
import BlackHoleSection from '@/components/landing/BlackHoleSection';
import CompanionSection from '@/components/landing/CompanionSection';
import InvitationSection from '@/components/landing/InvitationSection';
import { AmbientLiquid, LiquidDivider } from '@/components/ui';
import { PageTransition } from '@/components/motion/PageTransition';

export const metadata: Metadata = {
  title: 'ABYSS — Learn the depths of the Universe',
  description:
    'An interactive universe where curiosity becomes exploration. Explore celestial objects in 3D, run astrophysics simulations, follow guided journeys, and learn with an AI companion.',
  openGraph: {
    title: 'ABYSS — Learn the depths of the Universe',
    description:
      'An interactive universe where curiosity becomes exploration. Explore, experiment and understand the cosmos with ABYSS.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'ABYSS — Learn the depths of the Universe',
    description:
      'An interactive universe where curiosity becomes exploration. Explore, experiment and understand the cosmos with ABYSS.',
  },
};

/**
 * Public landing page at "/".
 *
 * The interactive observatory dashboard now lives at "/app" (see
 * app/(app)/app/page.tsx). This marketing route sits outside the app shell and
 * provider tree so it renders as a fast, self-contained storytelling page.
 */
export default function LandingPage() {
  return (
    <div className="relative z-10 min-h-screen overflow-x-clip bg-[#04060f] text-[#F5F4FF]">
      <AmbientLiquid variant="page" className="-z-10 opacity-50" />
      <a
        href="#main-content"
        className="sr-only rounded-full bg-[#6D4AFF] px-4 py-2 text-sm font-semibold text-white focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100]"
      >
        Skip to content
      </a>

      <LandingHeader />

      <PageTransition className="relative">
        <main id="main-content">
          <HeroSection />
          <LiquidDivider className="mx-auto max-w-[1280px] opacity-70" />
          <ScaleSection />
          <LiquidDivider className="mx-auto max-w-[1280px] opacity-70" />
          <ProblemSection />
          <LiquidDivider className="mx-auto max-w-[1280px] opacity-70" />
          <ModulesSection />
          <LiquidDivider className="mx-auto max-w-[1280px] opacity-70" />
          <BlackHoleSection />
          <LiquidDivider className="mx-auto max-w-[1280px] opacity-70" />
          <CompanionSection />
          <LiquidDivider className="mx-auto max-w-[1280px] opacity-70" />
          <InvitationSection />
        </main>
      </PageTransition>

      <LandingFooter landing />
    </div>
  );
}
