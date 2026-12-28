import Link from 'next/link';
import { ArrowLeft, Compass, Orbit } from 'lucide-react';

export default function NotFound() {
  return (
    <main
      id="main-content"
      className="relative isolate flex min-h-screen items-center justify-center overflow-hidden px-4 py-16 sm:px-6"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 overflow-hidden"
      >
        <div className="abyss-grid-lines absolute inset-0 opacity-60" />
        <div className="abyss-animate-glow absolute top-1/2 left-1/2 h-96 w-[560px] max-w-full -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#6D4AFF]/22 blur-[120px]" />
        <div className="absolute right-0 bottom-0 h-64 w-64 rounded-full bg-[#50C6E8]/12 blur-[100px]" />
      </div>

      <div className="abyss-card abyss-border-glow relative w-full max-w-xl rounded-[32px] p-8 text-center sm:p-12">
        <span className="abyss-liquid mx-auto flex h-14 w-14 items-center justify-center rounded-[18px] text-white">
          <Orbit className="h-6 w-6" aria-hidden="true" />
        </span>
        <p className="abyss-eyebrow mt-5">Signal Lost · 404</p>
        <h1 className="abyss-hero-title mt-3 text-[clamp(2rem,5vw,3.25rem)] text-[#F5F4FF]">
          This region of the Abyss is <span className="abyss-gradient-text">uncharted</span>.
        </h1>
        <p className="mx-auto mt-4 max-w-md text-sm leading-relaxed text-[#A5A7C4]">
          The page you requested has drifted beyond the mapped observatory. Re-enter from the
          landing page or continue into the application.
        </p>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/"
            className="abyss-btn abyss-btn-primary h-10 shrink-0 gap-2 rounded-xl px-5 text-sm"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Return to Landing</span>
          </Link>
          <Link
            href="/app"
            className="abyss-btn abyss-btn-outline h-10 shrink-0 gap-2 rounded-xl px-5 text-sm"
          >
            <Compass className="h-4 w-4" aria-hidden="true" />
            <span>Open Observatory</span>
          </Link>
        </div>
      </div>
    </main>
  );
}
