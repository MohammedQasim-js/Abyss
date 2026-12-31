export default function Loading() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading ABYSS view"
      className="mx-auto max-w-[1320px] space-y-4 px-4 py-8 sm:px-6 lg:px-8"
    >
      <div className="flex items-center justify-between gap-4 border-b border-[#f1e9d8]/10 pb-5">
        <div className="space-y-2.5">
          <div className="h-2.5 w-28 rounded-[2px] bg-[#62c7d6]/25" />
          <div className="h-8 w-64 max-w-full rounded-[3px] bg-[#f1e9d8]/10" />
        </div>
        <div className="hidden h-2.5 w-36 rounded-[2px] bg-[#f1e9d8]/8 sm:block" />
      </div>

      <div className="abyss-card relative overflow-hidden p-6 sm:p-8">
        <div
          aria-hidden="true"
          className="abyss-grid-lines pointer-events-none absolute inset-0 opacity-50"
        />
        <div className="relative max-w-md animate-pulse space-y-4">
          <div className="h-2.5 w-24 rounded-[2px] bg-[#e3a64b]/35" />
          <div className="h-10 w-80 max-w-full rounded-[3px] bg-[#f1e9d8]/10" />
          <div className="h-3.5 w-full rounded-[2px] bg-[#f1e9d8]/8" />
          <div className="h-3.5 w-2/3 rounded-[2px] bg-[#f1e9d8]/8" />
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[0, 1, 2].map((index) => (
          <div
            key={index}
            className="abyss-card relative h-40 animate-pulse space-y-3 p-5"
            aria-hidden="true"
          >
            <div className="h-2.5 w-20 rounded-[2px] bg-[#62c7d6]/25" />
            <div className="h-5 w-2/3 rounded-[3px] bg-[#f1e9d8]/10" />
            <div className="h-3 w-full rounded-[2px] bg-[#f1e9d8]/8" />
            <div className="h-3 w-4/5 rounded-[2px] bg-[#f1e9d8]/8" />
          </div>
        ))}
      </div>
    </div>
  );
}
