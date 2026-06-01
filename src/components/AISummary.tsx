'use client';

import { useState } from 'react';
import type { AISummary } from '@/types';

interface AISummaryProps {
  summary: AISummary;
  loading: boolean;
  owner: string;
  name: string;
}

export default function AISummaryCard({ summary, loading, owner, name }: AISummaryProps) {
  const [regenerating, setRegenerating] = useState(false);

  async function handleRegenerate() {
    setRegenerating(true);
    try {
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ owner, repo: name }),
      });
      if (res.ok) {
        // Force a full page reload to get fresh server-rendered data
        window.location.reload();
      }
    } catch {
      // silently fail
    } finally {
      setRegenerating(false);
    }
  }

  if (loading || regenerating) {
    return (
      <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
        <div className="mb-4 h-8 w-3/4 animate-pulse rounded-lg bg-gradient-to-r from-gray-200 via-gray-100 to-gray-200" />
        <div className="space-y-3">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="flex items-center gap-3">
              <div className="h-5 w-5 animate-pulse rounded-full bg-gray-200" />
              <div className="h-4 flex-1 animate-pulse rounded bg-gradient-to-r from-gray-200 via-gray-100 to-gray-200" />
            </div>
          ))}
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-6 w-16 animate-pulse rounded-full bg-gray-200" />
          ))}
        </div>
        <div className="mt-4 h-3 w-full animate-pulse rounded bg-gray-200" />
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm">
      {/* 标题栏 */}
      <div className="mb-4 flex items-start justify-between">
        <h2 className="text-lg font-semibold text-gray-900">AI 项目解读</h2>
        <button
          onClick={handleRegenerate}
          disabled={regenerating}
          className="rounded-lg border border-[#1677FF] px-3 py-1 text-sm text-[#1677FF] transition-colors hover:bg-[#1677FF] hover:text-white disabled:opacity-50"
        >
          {regenerating ? '生成中...' : '重新生成'}
        </button>
      </div>

      {/* 一句话总结 */}
      <p className="mb-5 text-xl font-medium leading-relaxed text-gray-800">
        {summary.one_liner}
      </p>

      {/* 核心功能 */}
      {summary.core_features.length > 0 && (
        <div className="mb-4">
          <h3 className="mb-2 text-sm font-medium text-gray-500">核心功能</h3>
          <ol className="space-y-2">
            {summary.core_features.map((feature, i) => (
              <li key={i} className="flex items-start gap-2 text-sm text-gray-700">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-green-100 text-xs font-bold text-green-600">
                  {i + 1}
                </span>
                <span>{feature}</span>
              </li>
            ))}
          </ol>
        </div>
      )}

      {/* 技术栈 */}
      {summary.tech_stack.length > 0 && (
        <div className="mb-4">
          <h3 className="mb-2 text-sm font-medium text-gray-500">技术栈</h3>
          <div className="flex flex-wrap gap-2">
            {summary.tech_stack.map((tech) => (
              <span
                key={tech}
                className="rounded-full bg-[#1677FF]/10 px-3 py-1 text-xs font-medium text-[#1677FF]"
              >
                {tech}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* 适用 / 不适用场景 */}
      <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
        {summary.suitable_for.length > 0 && (
          <div className="rounded-xl border border-green-200 bg-green-50 p-3">
            <h3 className="mb-1.5 text-xs font-semibold text-green-700">适用场景</h3>
            <ul className="space-y-1">
              {summary.suitable_for.map((s, i) => (
                <li key={i} className="flex items-center gap-1.5 text-xs text-green-800">
                  <svg className="h-3.5 w-3.5 shrink-0 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                  {s}
                </li>
              ))}
            </ul>
          </div>
        )}
        {summary.not_suitable_for.length > 0 && (
          <div className="rounded-xl border border-red-200 bg-red-50 p-3">
            <h3 className="mb-1.5 text-xs font-semibold text-red-700">不适用场景</h3>
            <ul className="space-y-1">
              {summary.not_suitable_for.map((s, i) => (
                <li key={i} className="flex items-center gap-1.5 text-xs text-red-800">
                  <svg className="h-3.5 w-3.5 shrink-0 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                  {s}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* 成熟度评分 */}
      <div>
        <div className="mb-1 flex items-center justify-between text-xs text-gray-500">
          <span>成熟度评分</span>
          <span className="font-semibold text-gray-700">{summary.maturity_score}/100</span>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-gray-200">
          <div
            className="h-full rounded-full bg-[#1677FF] transition-all duration-500"
            style={{ width: `${summary.maturity_score}%` }}
          />
        </div>
      </div>
    </div>
  );
}
