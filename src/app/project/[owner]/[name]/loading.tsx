export default function ProjectDetailLoading() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      {/* Header skeleton */}
      <div className="card-dark p-6 rounded-xl mb-8">
        <div className="mb-3 h-9 w-2/3 skeleton-shimmer rounded-lg" />
        <div className="flex flex-wrap gap-3">
          <div className="h-6 w-24 skeleton-shimmer rounded-full" />
          <div className="h-6 w-20 skeleton-shimmer rounded-full" />
          <div className="h-6 w-16 skeleton-shimmer rounded-full" />
          <div className="h-6 w-16 skeleton-shimmer rounded-full" />
        </div>
      </div>

      {/* AI Summary skeleton */}
      <div className="card-dark p-6 rounded-xl mb-6">
        <div className="mb-4 h-7 w-3/5 skeleton-shimmer rounded-lg" />
        <div className="space-y-3">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="flex items-center gap-3">
              <div className="h-5 w-5 rounded-full skeleton-shimmer shrink-0" />
              <div className="h-4 flex-1 skeleton-shimmer rounded" />
            </div>
          ))}
        </div>
        <div className="mt-4 flex gap-2">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-6 w-16 skeleton-shimmer rounded-full" />
          ))}
        </div>
        <div className="mt-4 h-3 w-full skeleton-shimmer rounded" />
      </div>

      {/* Safety skeleton */}
      <div className="card-dark p-5 rounded-xl mb-6">
        <div className="flex items-center gap-4">
          <div className="h-16 w-16 rounded-full skeleton-shimmer shrink-0" />
          <div className="flex-1 space-y-2">
            <div className="h-6 w-24 rounded-full skeleton-shimmer" />
            <div className="h-4 w-48 rounded skeleton-shimmer" />
          </div>
          <div className="h-5 w-5 rounded skeleton-shimmer" />
        </div>
      </div>

      {/* Info grid skeleton */}
      <div className="mb-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="card-dark p-5 rounded-xl lg:col-span-2 space-y-4">
          <div className="h-5 w-3/4 skeleton-shimmer rounded" />
          <div className="flex flex-wrap gap-2">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-6 w-14 skeleton-shimmer rounded-full" />
            ))}
          </div>
          <div className="grid grid-cols-2 gap-3">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="h-6 skeleton-shimmer rounded" />
            ))}
          </div>
        </div>
        <div className="space-y-4">
          <div className="rounded-xl border border-success/20 bg-success/5 p-4 space-y-2">
            <div className="h-4 w-16 skeleton-shimmer rounded" />
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-3 w-full skeleton-shimmer rounded" />
            ))}
          </div>
          <div className="rounded-xl border border-danger/20 bg-danger/5 p-4 space-y-2">
            <div className="h-4 w-16 skeleton-shimmer rounded" />
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-3 w-full skeleton-shimmer rounded" />
            ))}
          </div>
        </div>
      </div>

      {/* Actions bar skeleton */}
      <div className="card-dark p-5 rounded-xl">
        <div className="flex flex-wrap gap-3">
          <div className="h-10 w-32 skeleton-shimmer rounded-lg" />
          <div className="h-10 w-40 skeleton-shimmer rounded-lg" />
          <div className="h-10 w-44 skeleton-shimmer rounded-lg" />
        </div>
      </div>
    </div>
  );
}
