export default function Loading() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading ABYSS view"
      className="mx-auto max-w-[1320px] space-y-6 px-4 py-8 sm:px-6 lg:px-8"
    >
      <div className="abyss-card abyss-border-glow relative overflow-hidden rounded-[28px] px-6 py-8 sm:px-9 sm:py-10">
        <div
          aria-hidden="true"
          className="abyss-grid-lines pointer-events-none absolute inset-0 opacity-50"
        />
        <div
          aria-hidden="true"
          className="abyss-animate-glow pointer-events-none absolute -top-24 -left-16 h-64 w-64 rounded-full bg-[#6D4AFF]/20 blur-[100px]"
        />
        <div className="relative animate-pulse space-y-3.5">
          <div className="h-3 w-36 rounded-full bg-[#50C6E8]/20" />
          <div className="h-9 w-72 max-w-full rounded-xl bg-[#A5A7C4]/12" />
          <div className="h-4 w-96 max-w-full rounded-full bg-[#A5A7C4]/10" />
        </div>
      </div>

      <div className="abyss-card relative h-[320px] w-full animate-pulse overflow-hidden rounded-[26px]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_70%_at_20%_20%,rgba(109,74,255,0.16),transparent_65%)]"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="abyss-glass-flat relative h-40 animate-pulse overflow-hidden rounded-[24px]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-10 -right-8 h-32 w-32 rounded-full bg-[#6D4AFF]/15 blur-[60px]"
          />
          <div className="space-y-3 p-5">
            <div className="h-3 w-20 rounded-full bg-[#A5A7C4]/12" />
            <div className="h-5 w-2/3 rounded-lg bg-[#A5A7C4]/10" />
            <div className="h-3 w-full rounded-full bg-[#A5A7C4]/8" />
          </div>
        </div>
        <div className="abyss-glass-flat relative h-40 animate-pulse overflow-hidden rounded-[24px]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-10 -right-8 h-32 w-32 rounded-full bg-[#50C6E8]/12 blur-[60px]"
          />
          <div className="space-y-3 p-5">
            <div className="h-3 w-20 rounded-full bg-[#A5A7C4]/12" />
            <div className="h-5 w-2/3 rounded-lg bg-[#A5A7C4]/10" />
            <div className="h-3 w-full rounded-full bg-[#A5A7C4]/8" />
          </div>
        </div>
        <div className="abyss-glass-flat relative h-40 animate-pulse overflow-hidden rounded-[24px] sm:col-span-2 lg:col-span-1">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-10 -right-8 h-32 w-32 rounded-full bg-[#A78BFA]/12 blur-[60px]"
          />
          <div className="space-y-3 p-5">
            <div className="h-3 w-20 rounded-full bg-[#A5A7C4]/12" />
            <div className="h-5 w-2/3 rounded-lg bg-[#A5A7C4]/10" />
            <div className="h-3 w-full rounded-full bg-[#A5A7C4]/8" />
          </div>
        </div>
      </div>
    </div>
  );
}
