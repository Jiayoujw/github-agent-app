import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "404 页面不存在 - GitHub Agent",
};

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[70vh] text-center px-4">
      {/* Illustration */}
      <div className="relative mb-8">
        <div className="text-8xl font-black text-gray-200 select-none">404</div>
        <div className="absolute inset-0 flex items-center justify-center">
          <svg
            className="w-24 h-24 text-primary/30"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            aria-hidden="true"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
        </div>
      </div>

      {/* Message */}
      <h1 className="text-2xl font-bold text-gray-900 mb-2">
        页面不存在
      </h1>
      <p className="text-gray-500 max-w-md mb-8">
        你访问的页面可能已被移除、链接失效，或者 URL 输入有误。请检查地址后重试。
      </p>

      {/* Actions */}
      <div className="flex items-center gap-4">
        <Link
          href="/"
          className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-medium text-white bg-primary hover:bg-primary-hover rounded-lg transition-colors shadow-sm"
        >
          <svg
            className="w-4 h-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"
            />
          </svg>
          返回首页
        </Link>
        <Link
          href="/compare"
          className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-medium text-gray-700 bg-white border border-gray-300 hover:bg-gray-50 rounded-lg transition-colors"
        >
          探索项目
        </Link>
      </div>
    </div>
  );
}
