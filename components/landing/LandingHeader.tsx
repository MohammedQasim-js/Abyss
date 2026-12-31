'use client';

import * as React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight, Menu, Orbit, X } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useLandingReducedMotion } from '@/components/landing/landing-motion';
import { Button } from '@/components/ui';
import { useDialogFocus } from '@/components/ui/useDialogFocus';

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
  const menuRef = React.useRef<HTMLDivElement | null>(null);
  const menuOpen = menuPathname === pathname;
  const setMenuOpen = React.useCallback(
    (open: boolean) => setMenuPathname(open ? pathname : null),
    [pathname]
  );

  useDialogFocus(menuOpen, menuRef, React.useCallback(() => setMenuOpen(false), [setMenuOpen]));

  React.useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 28);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const brand = (
    <>
      <span className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-[3px] border border-[#e3a64b]/55 bg-[#e3a64b]/10 text-[#e3a64b]">
        <Orbit className="h-[18px] w-[18px]" aria-hidden="true" />
        <span
          aria-hidden="true"
          className="absolute -top-1 -right-1 h-2 w-2 rounded-full border border-[#0b0f14] bg-[#62c7d6]"
        />
      </span>
      <span className="flex flex-col">
        <span className="font-display text-[27px] leading-none tracking-[0.01em] text-[#f1e9d8]">
          Abyss
        </span>
        <span className="mt-1.5 font-mono text-[8.5px] leading-none tracking-[0.18em] text-[#62c7d6] uppercase">
          Interactive Observatory
        </span>
      </span>
    </>
  );

  return (
    <>
      <header className="fixed inset-x-0 top-0 z-50">
        <div
          className={cn(
            'border-b transition-[background-color,border-color] duration-300',
            scrolled
              ? 'border-[#f1e9d8]/12 bg-[#0b0f14]/90 backdrop-blur-md'
              : 'border-transparent bg-transparent'
          )}
        >
          <div
            className={cn(
              'mx-auto flex h-[72px] max-w-[1440px] items-center justify-between gap-4 px-5 transition-[height] duration-300 sm:px-8 lg:px-12',
              scrolled && 'lg:h-[64px]'
            )}
          >
            {isLanding ? (
              <a
                href="#top"
                aria-label="ABYSS — back to top"
                className="flex shrink-0 items-center gap-3 whitespace-nowrap text-[#f1e9d8]"
              >
                {brand}
              </a>
            ) : (
              <Link
                href="/"
                aria-label="ABYSS Home"
                className="flex shrink-0 items-center gap-3 whitespace-nowrap text-[#f1e9d8]"
              >
                {brand}
              </Link>
            )}

            <nav aria-label="Primary" className="hidden items-center gap-1 lg:flex">
              {NAV_LINKS.map((item) => {
                const active = !('hash' in item) && pathname.startsWith(item.href);
                const className = cn(
                  'border-b-2 px-3 py-2 text-[13px] font-medium transition-colors duration-150',
                  active
                    ? 'border-[#e3a64b] text-[#f1e9d8]'
                    : 'border-transparent text-[#c9c6b8] hover:border-[#f1e9d8]/25 hover:text-[#f1e9d8]'
                );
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
                  <Link
                    key={item.label}
                    href={item.href}
                    aria-current={active ? 'page' : undefined}
                    className={className}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            <div className="flex shrink-0 items-center gap-2.5">
              <span className="hidden font-mono text-[10px] tracking-[0.12em] text-[#96a1aa] uppercase xl:inline">
                Open Atlas · 14 Objects
              </span>
              <Link
                href="/app"
                className="abyss-liquid group hidden h-10 items-center gap-2 rounded-[3px] px-5 text-[13px] font-semibold transition-transform duration-200 hover:-translate-y-px sm:inline-flex"
              >
                <span>Enter Abyss</span>
                <ArrowUpRight
                  className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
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
                className="h-10 w-10 border-[#f1e9d8]/18 bg-transparent text-[#f1e9d8] hover:border-[#e3a64b]/50 lg:hidden"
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
            ref={menuRef}
            id="landing-mobile-menu"
            role="dialog"
            aria-modal="true"
            aria-label="Site navigation"
            tabIndex={-1}
            initial={reduced ? false : { opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={reduced ? undefined : { opacity: 0 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-0 z-[60] flex flex-col bg-[#05080b]/97 outline-none lg:hidden"
          >
            <div className="relative flex h-[72px] shrink-0 items-center justify-between border-b border-[#f1e9d8]/10 px-5 sm:px-8">
              <span className="flex items-center gap-3 text-[#f1e9d8]">{brand}</span>
              <Button
                type="button"
                variant="outline"
                size="icon"
                onClick={() => setMenuOpen(false)}
                aria-label="Close navigation menu"
                className="h-10 w-10 border-[#f1e9d8]/18 bg-transparent text-[#f1e9d8] hover:border-[#e3a64b]/50"
              >
                <X className="h-[18px] w-[18px]" aria-hidden="true" />
              </Button>
            </div>

            <div className="relative flex flex-1 flex-col overflow-y-auto px-5 py-4 sm:px-8">
              <nav aria-label="Mobile primary" className="flex flex-1 flex-col justify-center">
                {NAV_LINKS.map((item) => {
                  const className =
                    'flex items-baseline justify-between gap-4 border-b border-[#f1e9d8]/10 py-5 font-display text-[clamp(1.9rem,7vw,2.65rem)] leading-none text-[#f1e9d8] transition-colors hover:text-[#e3a64b]';
                  if ('hash' in item) {
                    return isLanding ? (
                      <a
                        key={item.label}
                        href={item.hash}
                        onClick={() => setMenuOpen(false)}
                        className={className}
                      >
                        <span>{item.label}</span>
                      </a>
                    ) : (
                      <Link
                        key={item.label}
                        href={item.href}
                        onClick={() => setMenuOpen(false)}
                        className={className}
                      >
                        <span>{item.label}</span>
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
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </nav>

              <div className="mt-8 space-y-3 pb-10">
                <Link
                  href="/app"
                  onClick={() => setMenuOpen(false)}
                  className="abyss-liquid flex h-[52px] w-full items-center justify-center gap-2 rounded-[3px] text-sm font-semibold"
                >
                  <span>Enter Abyss</span>
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <p className="text-center font-mono text-[10px] tracking-[0.1em] text-[#96a1aa] uppercase">
                  Free to explore · No account required
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
