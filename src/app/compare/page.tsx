"use client";

import { useState } from "react";

/**
 * Compare page - side-by-side project comparison.
 * Client component because of form state management.
 *
 * TODO:
 * - Connect to real comparison API (github-compare skill)
 * - Add rich comparison results with charts
 * - Add shareable comparison URLs
 */
export default function ComparePage() {
  const [repo1, setRepo1] = useState("");
  const [repo2, setRepo2] = useState("");
  const [repo3, setRepo3] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);

  const handleCompare = async (e: React.FormEvent) => {
    e.preventDefault();

    const repos = [repo1, repo2, repo3].filter((r) => r.trim() !== "");
    if (repos.length < 2) return;

    setLoading(true);
    setResult(null);

    // TODO: call real comparison API
    // Simulate a comparison request
    await new Promise((resolve) => setTimeout(resolve, 1200));

    setResult(
      `已提交对比请求：${repos.join(", ")}。完整的对比功能即将上线。`
    );
    setLoading(false);
  };

  const handleClear = () => {
    setRepo1("");
    setRepo2("");
    setRepo3("");
    setResult(null);
  };

  return (
    <div className="max-w-2xl mx-auto page-enter">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">项目对比</h1>
        <p className="mt-1 text-gray-500">
          输入两个或更多 GitHub 仓库名称，横向对比它们的架构、社区活跃度和技术栈。
        </p>
      </div>

      {/* Comparison Form */}
      <form onSubmit={handleCompare} className="space-y-5">
        {/* Repo 1 */}
        <div>
          <label
            htmlFor="repo1"
            className="block text-sm font-medium text-gray-700 mb-1.5"
          >
            仓库 1 <span className="text-danger">*</span>
          </label>
          <div className="relative">
            <svg
              className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none"
              fill="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
            </svg>
            <input
              id="repo1"
              type="text"
              value={repo1}
              onChange={(e) => setRepo1(e.target.value)}
              placeholder="例如: facebook/react"
              className="w-full pl-10 pr-4 py-3 text-sm bg-white border border-gray-300 rounded-xl focus:border-primary focus:ring-2 focus:ring-primary/10 outline-none transition-all placeholder:text-gray-400"
            />
          </div>
        </div>

        {/* Repo 2 */}
        <div>
          <label
            htmlFor="repo2"
            className="block text-sm font-medium text-gray-700 mb-1.5"
          >
            仓库 2 <span className="text-danger">*</span>
          </label>
          <div className="relative">
            <svg
              className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none"
              fill="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
            </svg>
            <input
              id="repo2"
              type="text"
              value={repo2}
              onChange={(e) => setRepo2(e.target.value)}
              placeholder="例如: angular/angular"
              className="w-full pl-10 pr-4 py-3 text-sm bg-white border border-gray-300 rounded-xl focus:border-primary focus:ring-2 focus:ring-primary/10 outline-none transition-all placeholder:text-gray-400"
            />
          </div>
        </div>

        {/* Repo 3 (optional) */}
        <div>
          <label
            htmlFor="repo3"
            className="block text-sm font-medium text-gray-700 mb-1.5"
          >
            仓库 3 <span className="text-gray-400 font-normal">(可选)</span>
          </label>
          <div className="relative">
            <svg
              className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none"
              fill="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
            </svg>
            <input
              id="repo3"
              type="text"
              value={repo3}
              onChange={(e) => setRepo3(e.target.value)}
              placeholder="例如: vuejs/core"
              className="w-full pl-10 pr-4 py-3 text-sm bg-white border border-gray-300 rounded-xl focus:border-primary focus:ring-2 focus:ring-primary/10 outline-none transition-all placeholder:text-gray-400"
            />
          </div>
        </div>

        {/* Note */}
        <p className="flex items-start gap-2 text-xs text-gray-400">
          <svg
            className="w-4 h-4 mt-0.5 shrink-0"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
          目前支持公开仓库的对比分析。请输入 owner/repo 格式的完整仓库路径。
        </p>

        {/* Actions */}
        <div className="flex items-center gap-3 pt-2">
          <button
            type="submit"
            disabled={loading || repo1.trim() === "" || repo2.trim() === ""}
            className="flex items-center gap-2 px-6 py-2.5 text-sm font-medium text-white bg-primary hover:bg-primary-hover rounded-lg transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <>
                <svg
                  className="animate-spin w-4 h-4"
                  fill="none"
                  viewBox="0 0 24 24"
                >
                  <circle
                    className="opacity-25"
                    cx="12"
                    cy="12"
                    r="10"
                    stroke="currentColor"
                    strokeWidth="4"
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                  />
                </svg>
                对比中...
              </>
            ) : (
              <>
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
                    d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
                  />
                </svg>
                对比
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleClear}
            className="px-6 py-2.5 text-sm font-medium text-gray-600 bg-white border border-gray-300 hover:bg-gray-50 rounded-lg transition-colors"
          >
            清空
          </button>
        </div>
      </form>

      {/* Result placeholder */}
      {result && (
        <div className="mt-8 p-6 bg-success/5 border border-success/20 rounded-xl">
          <div className="flex items-start gap-3">
            <svg
              className="w-5 h-5 text-success mt-0.5 shrink-0"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
              />
            </svg>
            <div>
              <p className="text-sm font-medium text-gray-900">请求已提交</p>
              <p className="mt-1 text-sm text-gray-600">{result}</p>
            </div>
          </div>
        </div>
      )}

      {/* Empty state hint */}
      {!result && !loading && (
        <div className="mt-12 p-8 bg-gray-50 rounded-xl border border-dashed border-gray-300 text-center">
          <svg
            className="w-12 h-12 mx-auto mb-4 text-gray-300"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={1.5}
              d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"
            />
          </svg>
          <h3 className="text-sm font-medium text-gray-500 mb-1">
            开始项目对比
          </h3>
          <p className="text-xs text-gray-400">
            在上方输入至少两个 GitHub 仓库路径，点击对比按钮即可。
          </p>
        </div>
      )}
    </div>
  );
}
