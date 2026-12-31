import Link from 'next/link';
import { Orbit } from 'lucide-react';

interface LandingFooterProps {
  /** When true, render About as an in-page anchor; otherwise link back to the landing page. */
  landing?: boolean;
}

const MODULE_LINKS = [
  { label: 'Explore', href: '/explorer' },
  { label: 'Physics Lab', href: '/physics-lab' },
  { label: 'Journey Mode', href: '/journeys' },
  { label: 'Learning Hub', href: '/learning' },
] as const;

const OBSERVATORY_LINKS = [
  { label: 'Enter Abyss', href: '/app' },
  { label: 'Overview', href: '/app' },
  { label: 'My Progress', href: '/progress' },
] as const;

const LEGAL_LINKS = [
  { label: 'Privacy', href: '/privacy' },
  { label: 'Terms', href: '/terms' },
] as const;

/**
 * Public-site footer shared by the landing page and legal pages. Every link
 * resolves to a real route; scientific attribution matches the sources cited
 * throughout the observatory's curriculum, journeys and NASA integrations.
 */
export default function LandingFooter({ landing = false }: LandingFooterProps) {
  const year = new Date().getFullYear();

  return (
    <footer className="relative overflow-hidden border-t border-[#f1e9d8]/10 bg-[#080c10]">
      <div className="relative mx-auto max-w-[1280px] px-5 pt-16 pb-10 sm:px-8 sm:pt-20 lg:px-12">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-5">
            <Link
              href="/"
              aria-label="ABYSS — home"
              className="inline-flex items-center gap-3 whitespace-nowrap text-[#f1e9d8]"
            >
              <span className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-[3px] border border-[#e3a64b]/55 bg-[#e3a64b]/10 text-[#e3a64b]">
                <Orbit className="h-5 w-5" aria-hidden="true" />
                <span
                  aria-hidden="true"
                  className="absolute -top-1 -right-1 h-2 w-2 rounded-full border border-[#080c10] bg-[#62c7d6]"
                />
              </span>
              <span className="flex flex-col">
                <span className="font-display text-[27px] leading-none text-[#f1e9d8]">
                  Abyss
                </span>
                <span className="mt-1.5 font-mono text-[11px] leading-none tracking-[0.18em] text-[#62c7d6] uppercase">
                  Interactive Observatory
                </span>
              </span>
            </Link>

            <p className="mt-6 max-w-md font-display text-[clamp(1.5rem,2.4vw,1.95rem)] leading-tight text-[#f1e9d8]">
              Learn the depths of the{' '}
              <span className="text-[#e3a64b]">Universe.</span>
            </p>
            <p className="mt-3 max-w-sm text-[14px] leading-relaxed text-[#96a1aa]">
              An interactive digital observatory where curiosity becomes
              exploration — through 3D discovery, physics simulations, guided
              journeys and structured lessons.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-7">
            <div>
              <p className="font-mono text-[11px] tracking-[0.18em] text-[#62c7d6] uppercase">
                Modules
              </p>
              <ul className="mt-5 space-y-3">
                {MODULE_LINKS.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-[14px] text-[#c9c6b8] transition-colors duration-150 hover:text-[#f1e9d8]"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <p className="font-mono text-[11px] tracking-[0.18em] text-[#62c7d6] uppercase">
                Observatory
              </p>
              <ul className="mt-5 space-y-3">
                {OBSERVATORY_LINKS.map((link) => (
                  <li key={`${link.label}-${link.href}`}>
                    <Link
                      href={link.href}
                      className="text-[14px] text-[#c9c6b8] transition-colors duration-150 hover:text-[#f1e9d8]"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
                <li>
                  {landing ? (
                    <a
                      href="#about"
                      className="text-[14px] text-[#c9c6b8] transition-colors duration-150 hover:text-[#f1e9d8]"
                    >
                      About
                    </a>
                  ) : (
                    <Link
                      href="/#about"
                      className="text-[14px] text-[#c9c6b8] transition-colors duration-150 hover:text-[#f1e9d8]"
                    >
                      About
                    </Link>
                  )}
                </li>
              </ul>
            </div>

            <div>
              <p className="font-mono text-[11px] tracking-[0.18em] text-[#62c7d6] uppercase">
                Legal
              </p>
              <ul className="mt-5 space-y-3">
                {LEGAL_LINKS.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-[14px] text-[#c9c6b8] transition-colors duration-150 hover:text-[#f1e9d8]"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-14 grid gap-8 border-t border-[#f1e9d8]/10 pt-8 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-8">
            <p className="font-mono text-[11px] tracking-[0.18em] text-[#96a1aa] uppercase">
              Scientific sources &amp; attribution
            </p>
            <p className="mt-3 max-w-[68ch] text-[12.5px] leading-relaxed text-[#96a1aa]">
              ABYSS draws on publicly documented astronomy references and data
              from NASA, NASA/JPL Solar System Dynamics, the NASA Exoplanet
              Archive (Caltech/IPAC), the NASA Image &amp; Video Library, and IAU
              nominal constants. Individual lessons, journeys and simulations
              cite their specific sources in-app.
            </p>
            <p className="mt-2.5 max-w-[68ch] text-[12.5px] leading-relaxed text-[#96a1aa]">
              Visualizations, renderings and simulations are educational
              illustrations. Sizes, distances, colors and timings are not to
              scale unless explicitly stated.
            </p>
          </div>

          <div className="flex flex-col gap-2 lg:col-span-4 lg:items-end lg:text-right">
            <p className="font-mono text-[11px] tracking-[0.14em] text-[#96a1aa] uppercase">
              &copy; {year} ABYSS Observatory
            </p>
            <p className="text-[12px] text-[#96a1aa]">
              Built for curious minds, everywhere.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
