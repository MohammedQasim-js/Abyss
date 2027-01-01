import * as React from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import LandingHeader from '@/components/landing/LandingHeader';
import LandingFooter from '@/components/landing/LandingFooter';
import { GlassPanel } from '@/components/ui';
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
    <div className="relative z-10 min-h-screen overflow-x-clip bg-[#05080b] text-[#f1e9d8]">
      <a
        href="#legal-content"
        className="sr-only rounded-[3px] bg-[#e3a64b] px-4 py-2 text-sm font-semibold text-[#0b0f14] focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-[100]"
      >
        Skip to content
      </a>

      <LandingHeader />

      <main id="legal-content" tabIndex={-1} className="relative overflow-hidden pt-[72px]">
        <div
          aria-hidden="true"
          className="abyss-grid-lines pointer-events-none absolute inset-0 opacity-60"
        />

        <PageTransition className="relative mx-auto max-w-[960px] px-5 pt-12 pb-24 sm:px-8 sm:pt-16 sm:pb-28">
          <Link
            href="/"
            className="group inline-flex items-center gap-2 text-[13px] font-medium text-[#96a1aa] transition-colors duration-150 hover:text-[#f1e9d8]"
          >
            <ArrowLeft
              className="h-3.5 w-3.5 transition-transform duration-200 group-hover:-translate-x-0.5"
              aria-hidden="true"
            />
            Back to ABYSS
          </Link>

          <header className="mt-8 border-b border-[#f1e9d8]/10 pb-8">
            <p className="font-mono text-[11px] tracking-[0.18em] text-[#e3a64b] uppercase">
              {eyebrow}
            </p>
            <h1 className="abyss-hero-title mt-5 text-[clamp(2.4rem,5.5vw,4rem)] text-[#f1e9d8]">
              {title}
            </h1>
            <p className="mt-5 max-w-2xl text-[15px] leading-relaxed text-[#96a1aa] sm:text-base">
              {description}
            </p>
            <p className="mt-5 font-mono text-[11px] tracking-[0.14em] text-[#62c7d6] uppercase">
              Last updated &middot; {lastUpdated}
            </p>
          </header>

          <GlassPanel
            variant="default"
            className="legal-prose mt-10 rounded-[3px] p-6 sm:p-9 lg:p-11"
          >
            {children}
          </GlassPanel>
        </PageTransition>
      </main>

      <LandingFooter />
    </div>
  );
}
