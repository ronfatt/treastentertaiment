export function HeroSkeleton() {
  return <div className="shimmer h-[440px] rounded-2xl border border-white/10 bg-white/5" />;
}

export function CarouselSkeleton() {
  return (
    <div className="grid auto-cols-[260px] grid-flow-col gap-4 overflow-hidden">
      {Array.from({ length: 5 }).map((_, idx) => (
        <div key={idx} className="overflow-hidden rounded-xl border border-white/10 bg-white/5">
          <div className="shimmer aspect-video bg-white/10" />
          <div className="space-y-2 p-3">
            <div className="shimmer h-3 w-3/4 rounded bg-white/10" />
            <div className="shimmer h-3 w-1/2 rounded bg-white/10" />
          </div>
        </div>
      ))}
    </div>
  );
}

export function GridSkeleton() {
  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {Array.from({ length: 8 }).map((_, idx) => (
        <div key={idx} className="overflow-hidden rounded-xl border border-white/10 bg-white/5">
          <div className="shimmer aspect-video bg-white/10" />
          <div className="space-y-2 p-3">
            <div className="shimmer h-3 w-3/4 rounded bg-white/10" />
            <div className="shimmer h-3 w-1/2 rounded bg-white/10" />
          </div>
        </div>
      ))}
    </div>
  );
}
