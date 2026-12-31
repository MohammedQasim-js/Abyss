import Link from 'next/link';
import { ArrowLeft, Compass, Orbit } from 'lucide-react';

export default function NotFound() {
  return (
    <main
      id="main-content"
      className="relative isolate flex min-h-screen items-center justify-center overflow-hidden bg-[#0b0f14] px-4 py-16 text-[#f1e9d8] sm:px-6"
    >
      <div
        aria-hidden="true"
        className="abyss-grid-lines pointer-events-none absolute inset-0 -z-10 opacity-60"
      />

      <div className="abyss-card relative w-full max-w-xl rounded-[4px] p-8 text-center sm:p-12">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-[3px] border border-[#e3a64b]/55 bg-[#e3a64b]/10 text-[#e3a64b]">
          <Orbit className="h-6 w-6" aria-hidden="true" />
        </span>
        <p className="mt-5 font-mono text-[10px] tracking-[0.18em] text-[#e3a64b] uppercase">
          Signal Lost · 404
        </p>
        <h1 className="abyss-hero-title mt-3 text-[clamp(2rem,5vw,3.25rem)] text-[#f1e9d8]">
          This region of the Abyss is <span className="abyss-gradient-text">uncharted</span>.
        </h1>
        <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-[#96a1aa]">
          The page you requested has drifted beyond the mapped observatory. Re-enter from the
          landing page or continue into the application.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/"
            className="abyss-btn abyss-btn-primary h-10 shrink-0 gap-2 rounded-[3px] px-5 text-sm"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Return to Landing</span>
          </Link>
          <Link
            href="/app"
            className="abyss-btn abyss-btn-outline h-10 shrink-0 gap-2 rounded-[3px] px-5 text-sm"
          >
            <Compass className="h-4 w-4" aria-hidden="true" />
            <span>Open Observatory</span>
          </Link>
        </div>
      </div>
    </main>
  );
}
