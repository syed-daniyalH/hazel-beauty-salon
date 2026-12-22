export default function Loading() {
  return (
    <div className="hazel-section pt-8 md:pt-12">
      <div className="hazel-shell">
        <div className="grid items-end gap-8 lg:grid-cols-[1.02fr_0.98fr]">
          <div className="max-w-3xl space-y-4">
            <div className="h-4 w-28 animate-pulse rounded bg-white/10" />
            <div className="h-12 w-3/4 animate-pulse rounded bg-white/10" />
            <div className="h-6 w-full animate-pulse rounded bg-white/8" />
            <div className="h-6 w-2/3 animate-pulse rounded bg-white/8" />
            <div className="mt-8 flex gap-4">
              <div className="h-12 w-40 animate-pulse rounded bg-white/10" />
              <div className="h-12 w-36 animate-pulse rounded bg-white/8" />
            </div>
          </div>
          <div className="aspect-[4/5] animate-pulse rounded bg-white/6 md:aspect-[5/6]" />
        </div>
      </div>
    </div>
  );
}
