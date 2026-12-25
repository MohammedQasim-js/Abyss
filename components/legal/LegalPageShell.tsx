import * as React from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import LandingHeader from '@/components/landing/LandingHeader';
import LandingFooter from '@/components/landing/LandingFooter';
import { AmbientLiquid, GlassPanel } from '@/components/ui';
import { PageTransition } from '@/components/motion/PageTransition';

interface LegalPageShellProps {
  eyebrow: string;
  title: string;
  description: string;
  lastUpdated: string;
  children: React.ReactNode;
}

/**
 * Shared public layout for /privacy and /terms. Renders outside the app
 * providers, matching the landing page's header, footer and dark observatory
 * atmosphere.
 */
export default function LegalPageShell({
  eyebrow,
  title,
  description,
  lastUpdated,
  children,
}: LegalPageShellProps) {
  return (
    <div className="relative z-10 min-h-screen overflow-x-clip bg-[#04060f] text-[#F5F4FF]">
      <AmbientLiquid variant="page" className="-z-10 opacity-50" />
      <a
        href="#legal-content"
        className="sr-only rounded-full bg-[#6D4AFF] px-4 py-2 text-sm font-semibold text-white focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100]"
      >
        Skip to content
      </a>

      <LandingHeader />

      <main id="legal-content" className="relative overflow-hidden pt-[72px]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-[-20%] right-[-10%] h-[62vh] w-[62vw] rounded-full bg-[radial-gradient(closest-side,rgba(109,74,255,0.22),transparent_70%)]"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute top-[20%] left-[-14%] h-[52vh] w-[52vw] rounded-full bg-[radial-gradient(closest-side,rgba(80,198,232,0.08),transparent_70%)]"
        />
        <div
          aria-hidden="true"
          className="landing-stars pointer-events-none absolute inset-0 opacity-[0.16]"
        />

        <PageTransition className="relative mx-auto max-w-[960px] px-5 pt-12 pb-24 sm:px-8 sm:pt-16 sm:pb-28">
          <Link
            href="/"
            className="group inline-flex items-center gap-2 text-[13px] font-medium text-[#A5A7C4] transition-colors duration-200 hover:text-[#F5F4FF]"
          >
            <ArrowLeft
              className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-x-0.5"
              aria-hidden="true"
            />
            Back to ABYSS
          </Link>

          <header className="mt-8">
            <p className="abyss-eyebrow">{eyebrow}</p>
            <h1 className="abyss-hero-title mt-5 text-[clamp(2.4rem,6vw,4.4rem)] text-[#F5F4FF]">
              {title}
            </h1>
            <p className="mt-5 max-w-2xl text-[15px] leading-relaxed text-[#A5A7C4] sm:text-base">
              {description}
            </p>
            <p className="mt-5 font-mono text-[10px] tracking-[0.22em] text-[#50C6E8]/80 uppercase">
              Last updated &middot; {lastUpdated}
            </p>
          </header>

          <GlassPanel
            variant="default"
            className="legal-prose mt-10 rounded-[28px] p-6 sm:p-9 lg:p-11"
          >
            {children}
          </GlassPanel>
        </PageTransition>
      </main>

      <LandingFooter />
    </div>
  );
}
