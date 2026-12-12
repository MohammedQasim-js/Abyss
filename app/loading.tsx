export default function Loading() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading ABYSS view"
      className="mx-auto max-w-[1320px] space-y-6 px-4 py-8 sm:px-6 lg:px-8"
    >
      <div className="space-y-3">
        <div className="h-3.5 w-32 animate-pulse rounded bg-[#17182B]" />
        <div className="h-9 w-72 max-w-full animate-pulse rounded-lg bg-[#17182B]" />
        <div className="h-4 w-96 max-w-full animate-pulse rounded bg-[#17182B]/80" />
      </div>

      <div className="h-[320px] w-full animate-pulse rounded-2xl border border-[#A5A7C4]/12 bg-[#101329]" />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="h-40 animate-pulse rounded-2xl border border-[#A5A7C4]/12 bg-[#101329]" />
        <div className="h-40 animate-pulse rounded-2xl border border-[#A5A7C4]/12 bg-[#101329]" />
        <div className="h-40 animate-pulse rounded-2xl border border-[#A5A7C4]/12 bg-[#101329] sm:col-span-2 lg:col-span-1" />
      </div>
    </div>
  );
}
