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
    <footer className="relative overflow-hidden border-t border-white/[0.06] bg-[#04060f]">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-[-35%] left-[-10%] h-[60vh] w-[55vw] rounded-full bg-[radial-gradient(closest-side,rgba(109,74,255,0.14),transparent_70%)]"
      />
      <div
        aria-hidden="true"
        className="landing-stars pointer-events-none absolute inset-0 opacity-[0.1]"
      />

      <div className="relative mx-auto max-w-[1280px] px-5 pt-16 pb-10 sm:px-8 sm:pt-20 lg:px-12">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-5">
            <Link
              href="/"
              aria-label="ABYSS — home"
              className="inline-flex items-center gap-3 whitespace-nowrap text-[#F5F4FF]"
            >
              <span className="abyss-liquid relative flex h-10 w-10 shrink-0 items-center justify-center rounded-[13px] text-white">
                <Orbit className="h-5 w-5" aria-hidden="true" />
                <span
                  aria-hidden="true"
                  className="absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full bg-[#50C6E8] shadow-[0_0_10px_2px_rgba(80,198,232,0.65)]"
                />
              </span>
              <span className="flex flex-col">
                <span className="font-display text-[18px] leading-none font-bold tracking-[0.28em] text-[#F5F4FF]">
                  ABYSS
                </span>
                <span className="mt-1.5 font-mono text-[8.5px] leading-none tracking-[0.26em] text-[#A5A7C4]/75 uppercase">
                  Digital Observatory
                </span>
              </span>
            </Link>

            <p className="mt-6 font-display text-[clamp(1.35rem,2.4vw,1.75rem)] leading-tight font-semibold tracking-[-0.025em] text-[#F5F4FF]">
              Learn the depths of the{' '}
              <span className="abyss-gradient-text">Universe.</span>
            </p>
            <p className="mt-3 max-w-sm text-[14px] leading-relaxed text-[#A5A7C4]">
              An interactive digital observatory where curiosity becomes
              exploration — through 3D discovery, physics simulations, guided
              journeys and structured lessons.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-7">
            <div>
              <h2 className="font-mono text-[10px] tracking-[0.24em] text-[#50C6E8]/85 uppercase">
                Modules
              </h2>
              <ul className="mt-5 space-y-3">
                {MODULE_LINKS.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-[14px] text-[#C9CBE0] transition-colors duration-200 hover:text-[#F5F4FF]"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <h2 className="font-mono text-[10px] tracking-[0.24em] text-[#50C6E8]/85 uppercase">
                Observatory
              </h2>
              <ul className="mt-5 space-y-3">
                {OBSERVATORY_LINKS.map((link) => (
                  <li key={`${link.label}-${link.href}`}>
                    <Link
                      href={link.href}
                      className="text-[14px] text-[#C9CBE0] transition-colors duration-200 hover:text-[#F5F4FF]"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
                <li>
                  {landing ? (
                    <a
                      href="#about"
                      className="text-[14px] text-[#C9CBE0] transition-colors duration-200 hover:text-[#F5F4FF]"
                    >
                      About
                    </a>
                  ) : (
                    <Link
                      href="/#about"
                      className="text-[14px] text-[#C9CBE0] transition-colors duration-200 hover:text-[#F5F4FF]"
                    >
                      About
                    </Link>
                  )}
                </li>
              </ul>
            </div>

            <div>
              <h2 className="font-mono text-[10px] tracking-[0.24em] text-[#50C6E8]/85 uppercase">
                Legal
              </h2>
              <ul className="mt-5 space-y-3">
                {LEGAL_LINKS.map((link) => (
                  <li key={link.href}>
                    <Link
                      href={link.href}
                      className="text-[14px] text-[#C9CBE0] transition-colors duration-200 hover:text-[#F5F4FF]"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        <div className="mt-14 grid gap-8 border-t border-white/[0.07] pt-8 lg:grid-cols-12 lg:gap-10">
          <div className="lg:col-span-8">
            <p className="font-mono text-[9.5px] tracking-[0.22em] text-[#A5A7C4]/65 uppercase">
              Scientific sources &amp; attribution
            </p>
            <p className="mt-3 max-w-3xl text-[12.5px] leading-relaxed text-[#A5A7C4]/85">
              ABYSS draws on publicly documented astronomy references and data
              from NASA, NASA/JPL Solar System Dynamics, the NASA Exoplanet
              Archive (Caltech/IPAC), the NASA Image &amp; Video Library, and IAU
              nominal constants. Individual lessons, journeys and simulations
              cite their specific sources in-app.
            </p>
            <p className="mt-2.5 max-w-3xl text-[12.5px] leading-relaxed text-[#A5A7C4]/65">
              Visualizations, renderings and simulations are educational
              illustrations. Sizes, distances, colors and timings are not to
              scale unless explicitly stated.
            </p>
          </div>

          <div className="flex flex-col gap-2 lg:col-span-4 lg:items-end lg:text-right">
            <p className="font-mono text-[10px] tracking-[0.16em] text-[#A5A7C4]/65 uppercase">
              &copy; {year} ABYSS Observatory
            </p>
            <p className="text-[12px] text-[#A5A7C4]/55">
              Built for curious minds, everywhere.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
