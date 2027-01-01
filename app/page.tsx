import type { Metadata } from 'next';
import LandingHeader from '@/components/landing/LandingHeader';
import LandingFooter from '@/components/landing/LandingFooter';
import HeroSection from '@/components/landing/HeroSection';
import ScaleSection from '@/components/landing/ScaleSection';
import ProblemSection from '@/components/landing/ProblemSection';
import LearningApproachSection from '@/components/landing/LearningApproachSection';
import CosmicExplorerSection from '@/components/landing/CosmicExplorerSection';
import PhysicsLabSection from '@/components/landing/PhysicsLabSection';
import BlackHoleSection from '@/components/landing/BlackHoleSection';
import CompanionSection from '@/components/landing/CompanionSection';
import LearningPathSection from '@/components/landing/LearningPathSection';
import InvitationSection from '@/components/landing/InvitationSection';
import { PageTransition } from '@/components/motion/PageTransition';

export const metadata: Metadata = {
  title: 'ABYSS — Learn the depths of the Universe',
  description:
    'An interactive observatory where curiosity becomes exploration. Explore celestial objects in 3D, test astrophysics in simulations, follow guided journeys, and learn with a companion that stays in context.',
  openGraph: {
    title: 'ABYSS — Learn the depths of the Universe',
    description:
      'An interactive observatory where curiosity becomes exploration. Explore, experiment and understand the cosmos with ABYSS.',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'ABYSS — Learn the depths of the Universe',
    description:
      'An interactive observatory where curiosity becomes exploration. Explore, experiment and understand the cosmos with ABYSS.',
  },
};

/**
 * Public landing page at "/".
 *
 * The interactive observatory dashboard lives at "/app" (see
 * app/(app)/app/page.tsx). This marketing route sits outside the app shell and
 * provider tree so it renders as a self-contained editorial storytelling page.
 */
export default function LandingPage() {
  return (
    <div className="relative z-10 min-h-screen overflow-x-clip bg-[#05080b] text-[#f1e9d8]">
      <a
        href="#main-content"
        className="fixed top-4 left-4 z-[100] -translate-y-[calc(100%+1.5rem)] rounded-[3px] bg-[#e3a64b] px-4 py-2 text-sm font-semibold text-[#0b0f14] focus:translate-y-0"
      >
        Skip to content
      </a>

      <LandingHeader />

      <PageTransition className="relative">
        <main id="main-content" tabIndex={-1}>
          <HeroSection />
          <ScaleSection />
          <ProblemSection />
          <LearningApproachSection />
          <CosmicExplorerSection />
          <PhysicsLabSection />
          <BlackHoleSection />
          <CompanionSection />
          <LearningPathSection />
          <InvitationSection />
        </main>
      </PageTransition>

      <LandingFooter landing />
    </div>
  );
}
