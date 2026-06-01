export default function Loading() {
  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      {/* 头部骨架 */}
      <div className="mb-8">
        <div className="mb-3 h-9 w-2/3 animate-pulse rounded-lg bg-gray-200" />
        <div className="flex flex-wrap gap-3">
          <div className="h-6 w-24 animate-pulse rounded-full bg-gray-200" />
          <div className="h-6 w-20 animate-pulse rounded-full bg-gray-200" />
          <div className="h-6 w-16 animate-pulse rounded-full bg-gray-200" />
          <div className="h-6 w-16 animate-pulse rounded-full bg-gray-200" />
        </div>
      </div>

      {/* AI 摘要卡片骨架 */}
      <div className="mb-6 rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
        <div className="mb-4 h-7 w-3/5 animate-pulse rounded-lg bg-gradient-to-r from-gray-200 via-gray-100 to-gray-200" />
        <div className="space-y-3">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="flex items-center gap-3">
              <div className="h-5 w-5 animate-pulse rounded-full bg-gray-200" />
              <div className="h-4 w-full animate-pulse rounded bg-gradient-to-r from-gray-200 via-gray-100 to-gray-200" />
            </div>
          ))}
        </div>
        <div className="mt-4 flex gap-2">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-6 w-16 animate-pulse rounded-full bg-gray-200" />
          ))}
        </div>
        <div className="mt-4 h-3 w-full animate-pulse rounded bg-gray-200" />
      </div>

      {/* 安全评分骨架 */}
      <div className="mb-6 rounded-2xl border border-gray-200 bg-gray-50 p-5 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="h-16 w-16 animate-pulse rounded-full bg-gray-200" />
          <div className="flex-1">
            <div className="mb-2 h-6 w-24 animate-pulse rounded-full bg-gray-200" />
            <div className="h-4 w-48 animate-pulse rounded bg-gray-200" />
          </div>
        </div>
      </div>

      {/* 快速上手骨架 */}
      <div className="mb-6 rounded-2xl border border-gray-200 bg-gray-900 p-6 shadow-sm">
        <div className="mb-3 h-5 w-20 animate-pulse rounded bg-gray-700" />
        <div className="space-y-2">
          <div className="h-4 w-full animate-pulse rounded bg-gray-700" />
          <div className="h-4 w-3/4 animate-pulse rounded bg-gray-700" />
          <div className="h-4 w-1/2 animate-pulse rounded bg-gray-700" />
        </div>
      </div>

      {/* 信息网格骨架 */}
      <div className="mb-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm lg:col-span-2">
          <div className="mb-3 h-5 w-3/4 animate-pulse rounded bg-gray-200" />
          <div className="mb-4 flex flex-wrap gap-2">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="h-6 w-14 animate-pulse rounded-full bg-gray-200" />
            ))}
          </div>
          <div className="grid grid-cols-2 gap-3">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="h-6 animate-pulse rounded bg-gray-200" />
            ))}
          </div>
        </div>
        <div className="space-y-4">
          <div className="rounded-2xl border border-green-200 bg-green-50 p-4">
            <div className="mb-2 h-4 w-16 animate-pulse rounded bg-green-200" />
            {[1, 2, 3].map((i) => (
              <div key={i} className="mb-1.5 h-3 w-full animate-pulse rounded bg-green-100" />
            ))}
          </div>
          <div className="rounded-2xl border border-red-200 bg-red-50 p-4">
            <div className="mb-2 h-4 w-16 animate-pulse rounded bg-red-200" />
            {[1, 2, 3].map((i) => (
              <div key={i} className="mb-1.5 h-3 w-full animate-pulse rounded bg-red-100" />
            ))}
          </div>
          <div className="rounded-2xl border border-yellow-200 bg-yellow-50 p-4">
            <div className="mb-2 h-4 w-16 animate-pulse rounded bg-yellow-200" />
            {[1, 2].map((i) => (
              <div key={i} className="mb-1.5 h-3 w-full animate-pulse rounded bg-yellow-100" />
            ))}
          </div>
        </div>
      </div>

      {/* 操作栏骨架 */}
      <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
        <div className="flex flex-wrap gap-3">
          <div className="h-10 w-36 animate-pulse rounded-lg bg-gray-200" />
          <div className="h-10 w-40 animate-pulse rounded-lg bg-gray-200" />
          <div className="h-10 w-28 animate-pulse rounded-lg bg-gray-200" />
        </div>
      </div>
    </div>
  );
}
