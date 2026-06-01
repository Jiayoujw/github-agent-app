/**
 * Full-page skeleton loader that mimics the Trending table layout.
 * Shown as a Suspense fallback during page transitions.
 */
export default function Loading() {
  return (
    <div className="min-h-[70vh] page-enter">
      {/* Hero skeleton */}
      <div className="mb-8">
        <div className="h-9 w-64 skeleton-shimmer rounded-lg mb-3" />
        <div className="h-5 w-96 skeleton-shimmer rounded-md" />
      </div>

      {/* Filter bar skeleton */}
      <div className="flex flex-wrap items-center gap-3 mb-6">
        <div className="h-10 w-28 skeleton-shimmer rounded-lg" />
        <div className="h-10 w-24 skeleton-shimmer rounded-lg" />
        <div className="h-10 w-20 skeleton-shimmer rounded-lg" />
      </div>

      {/* Table skeleton - mimics TrendingTable rows */}
      <div className="bg-white rounded-xl border border-gray-200 overflow-hidden shadow-sm">
        {/* Table header */}
        <div className="grid grid-cols-12 gap-4 px-6 py-4 border-b border-gray-100 bg-gray-50/50">
          <div className="col-span-1 h-4 skeleton-shimmer rounded" />
          <div className="col-span-4 h-4 skeleton-shimmer rounded" />
          <div className="col-span-2 h-4 skeleton-shimmer rounded" />
          <div className="col-span-2 h-4 skeleton-shimmer rounded" />
          <div className="col-span-2 h-4 skeleton-shimmer rounded" />
          <div className="col-span-1 h-4 skeleton-shimmer rounded" />
        </div>

        {/* Table rows */}
        {Array.from({ length: 8 }).map((_, i) => (
          <div
            key={i}
            className="grid grid-cols-12 gap-4 px-6 py-4 border-b border-gray-50 last:border-b-0"
          >
            {/* Rank */}
            <div className="col-span-1 flex items-center">
              <div className="h-5 w-5 skeleton-shimmer rounded-full" />
            </div>
            {/* Repo name + description */}
            <div className="col-span-4 space-y-2">
              <div className="flex items-center gap-2">
                <div className="h-5 w-5 skeleton-shimmer rounded" />
                <div className="h-5 w-36 skeleton-shimmer rounded" />
              </div>
              <div className="h-4 w-full skeleton-shimmer rounded" />
            </div>
            {/* Language */}
            <div className="col-span-2 flex items-center">
              <div className="h-5 w-16 skeleton-shimmer rounded-full" />
            </div>
            {/* Stars */}
            <div className="col-span-2 flex items-center">
              <div className="h-5 w-20 skeleton-shimmer rounded" />
            </div>
            {/* Forks */}
            <div className="col-span-2 flex items-center">
              <div className="h-5 w-16 skeleton-shimmer rounded" />
            </div>
            {/* Today stars */}
            <div className="col-span-1 flex items-center">
              <div className="h-5 w-12 skeleton-shimmer rounded" />
            </div>
          </div>
        ))}
      </div>

      {/* Pagination skeleton */}
      <div className="flex items-center justify-center gap-3 mt-6">
        <div className="h-9 w-20 skeleton-shimmer rounded-lg" />
        <div className="h-9 w-9 skeleton-shimmer rounded-lg" />
        <div className="h-9 w-9 skeleton-shimmer rounded-lg" />
        <div className="h-9 w-9 skeleton-shimmer rounded-lg" />
        <div className="h-9 w-20 skeleton-shimmer rounded-lg" />
      </div>
    </div>
  );
}
