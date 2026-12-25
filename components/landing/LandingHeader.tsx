'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight, Menu, Orbit, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useLandingReducedMotion } from '@/components/landing/landing-motion';
import {
  AmbientLiquid,
  Button,
  GlassNavigation,
  GlassPanel,
} from '@/components/ui';

const NAV_LINKS = [
  { label: 'Explore', href: '/explorer' },
  { label: 'Physics Lab', href: '/physics-lab' },
  { label: 'Journeys', href: '/journeys' },
  { label: 'About', hash: '#about', href: '/#about' },
] as const;

export default function LandingHeader() {
  const pathname = usePathname();
  const reduced = useLandingReducedMotion();
  const isLanding = pathname === '/';
  const [scrolled, setScrolled] = React.useState(false);
  const [menuPathname, setMenuPathname] = React.useState<string | null>(null);
  const menuOpen = menuPathname === pathname;
  const setMenuOpen = React.useCallback(
    (open: boolean) => setMenuPathname(open ? pathname : null),
    [pathname]
  );

  React.useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 28);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  React.useEffect(() => {
    if (!menuOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [menuOpen, setMenuOpen]);

  const brand = (
    <>
      <span className="abyss-liquid relative flex h-9 w-9 shrink-0 items-center justify-center rounded-[12px] text-white">
        <Orbit className="h-[18px] w-[18px]" aria-hidden="true" />
        <span
          aria-hidden="true"
          className="absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full bg-[#50C6E8] shadow-[0_0_10px_2px_rgba(80,198,232,0.65)]"
        />
      </span>
      <span className="flex flex-col">
        <span className="font-display text-[16px] leading-none font-bold tracking-[0.28em] text-[#F5F4FF]">
          ABYSS
        </span>
        <span className="mt-1.5 font-mono text-[8.5px] leading-none tracking-[0.26em] text-[#A5A7C4]/75 uppercase">
          Digital Observatory
        </span>
      </span>
    </>
  );

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-50">
        <div
          className={cn(
            'border-b transition-[background-color,border-color,backdrop-filter] duration-500',
            scrolled
              ? 'border-white/[0.08] bg-[#050714]/72 shadow-[0_24px_60px_-36px_rgba(0,0,0,0.95)] backdrop-blur-2xl'
              : 'border-transparent bg-transparent'
          )}
        >
          <div
            className={cn(
              'mx-auto flex h-[72px] max-w-[1440px] items-center justify-between gap-4 px-5 transition-[height] duration-500 sm:px-8 lg:px-12',
              scrolled && 'lg:h-[66px]'
            )}
          >
            {isLanding ? (
              <a
                href="#top"
                aria-label="ABYSS — back to top"
                className="group flex shrink-0 items-center gap-3 whitespace-nowrap text-[#F5F4FF]"
              >
                {brand}
              </a>
            ) : (
              <Link
                href="/"
                aria-label="ABYSS Home"
                className="group flex shrink-0 items-center gap-3 whitespace-nowrap text-[#F5F4FF]"
              >
                {brand}
              </Link>
            )}

            <GlassNavigation
              as="nav"
              variant="pill"
              aria-label="Primary"
              className="hidden items-center gap-0.5 p-1.5 lg:inline-flex"
            >
              {NAV_LINKS.map((item) => {
                const className =
                  'rounded-full px-4 py-2 text-[13px] font-medium text-[#C9CBE0] transition-colors duration-200 hover:bg-white/[0.07] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#50C6E8]';
                if ('hash' in item) {
                  return isLanding ? (
                    <a key={item.label} href={item.hash} className={className}>
                      {item.label}
                    </a>
                  ) : (
                    <Link key={item.label} href={item.href} className={className}>
                      {item.label}
                    </Link>
                  );
                }
                return (
                  <Link key={item.label} href={item.href} className={className}>
                    {item.label}
                  </Link>
                );
              })}
            </GlassNavigation>

            <div className="flex shrink-0 items-center gap-2.5">
              <Link
                href="/app"
                className="abyss-liquid group hidden h-10 items-center gap-2 rounded-full px-5 text-[13px] font-semibold text-white transition-transform duration-300 hover:-translate-y-0.5 sm:inline-flex"
              >
                <span>Enter Abyss</span>
                <ArrowUpRight
                  className="h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                  aria-hidden="true"
                />
              </Link>

              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={() => setMenuOpen(true)}
                aria-label="Open navigation menu"
                aria-expanded={menuOpen}
                aria-controls="landing-mobile-menu"
                className="h-10 w-10 rounded-full border-white/12 bg-white/[0.05] text-[#F5F4FF] backdrop-blur-md hover:border-[#A78BFA]/45 hover:bg-white/[0.09] lg:hidden"
              >
                <Menu className="h-[18px] w-[18px]" aria-hidden="true" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            id="landing-mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Site navigation"
            initial={reduced ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reduced ? undefined : { opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-0 z-[60] flex flex-col bg-[#04060F]/94 backdrop-blur-2xl lg:hidden"
          >
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 landing-stars opacity-40"
            />
            <AmbientLiquid variant="panel" className="opacity-70" />

            <div className="relative flex h-[72px] shrink-0 items-center justify-between px-5 sm:px-8">
              <span className="flex items-center gap-3 text-[#F5F4FF]">{brand}</span>
              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={() => setMenuOpen(false)}
                aria-label="Close navigation menu"
                className="h-10 w-10 rounded-full border-white/12 bg-white/[0.06] text-[#F5F4FF] hover:border-[#A78BFA]/45"
              >
                <X className="h-[18px] w-[18px]" aria-hidden="true" />
              </Button>
            </div>

            <GlassPanel
              variant="subtle"
              className="relative flex-1 overflow-y-auto px-5 py-4 sm:px-8"
            >
              <nav aria-label="Mobile primary" className="flex h-full flex-col justify-center gap-1">
                {NAV_LINKS.map((item, index) => {
                const className =
                  'group flex items-baseline justify-between gap-4 border-b border-white/[0.07] py-5 font-display text-[clamp(1.9rem,7vw,2.75rem)] font-semibold tracking-[-0.03em] text-[#F5F4FF] transition-colors hover:text-[#C4B5FD]';
                const content = (
                  <>
                    <span>{item.label}</span>
                    <span className="font-mono text-[11px] font-normal tracking-[0.2em] text-[#50C6E8]/80">
                      0{index + 1}
                    </span>
                  </>
                );
                if ('hash' in item) {
                  return isLanding ? (
                    <a
                      key={item.label}
                      href={item.hash}
                      onClick={() => setMenuOpen(false)}
                      className={className}
                    >
                      {content}
                    </a>
                  ) : (
                    <Link
                      key={item.label}
                      href={item.href}
                      onClick={() => setMenuOpen(false)}
                      className={className}
                    >
                      {content}
                    </Link>
                  );
                }
                  return (
                    <Link
                      key={item.label}
                      href={item.href}
                      onClick={() => setMenuOpen(false)}
                      className={className}
                    >
                      {content}
                    </Link>
                  );
                })}
                </nav>
            </GlassPanel>

            <div className="relative shrink-0 space-y-3 px-5 pt-6 pb-10 sm:px-8">
              <Link
                href="/app"
                onClick={() => setMenuOpen(false)}
                className="abyss-liquid flex h-13 min-h-[52px] w-full items-center justify-center gap-2 rounded-full text-sm font-semibold text-white"
              >
                <span>Enter Abyss</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <p className="text-center text-[11px] tracking-wide text-[#A5A7C4]">
                Free to explore · No account required
              </p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
