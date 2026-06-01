import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import AISummaryCard from '@/components/AISummary';
import SafetyBadge from '@/components/SafetyBadge';
import ActionsBar from './ActionsBar';
import type { Repo, AISummary, SafetyReport } from '@/types';

// ---------------------------------------------------------------------------
// Types
// ---------------------------------------------------------------------------

interface AnalyzeResponse {
  repo: Repo;
  summary: AISummary;
  safety: SafetyReport;
}

// ---------------------------------------------------------------------------
// Metadata
// ---------------------------------------------------------------------------

export async function generateMetadata({
  params,
}: {
  params: Promise<{ owner: string; name: string }>;
}): Promise<Metadata> {
  const { owner, name } = await params;
  return {
    title: `${owner}/${name} - GitHub 项目解读`,
    description: `查看 ${owner}/${name} 的项目详情、AI 解读和安全评估`,
  };
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function formatNumber(n: number): string {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1).replace(/\.0$/, '') + 'M';
  if (n >= 1_000) return (n / 1_000).toFixed(1).replace(/\.0$/, '') + 'k';
  return String(n);
}

function relativeTime(dateStr: string): string {
  const now = Date.now();
  const then = new Date(dateStr).getTime();
  const diffMs = now - then;
  const diffSec = Math.floor(diffMs / 1000);
  const diffMin = Math.floor(diffSec / 60);
  const diffHr = Math.floor(diffMin / 60);
  const diffDay = Math.floor(diffHr / 24);
  const diffMon = Math.floor(diffDay / 30);
  const diffYr = Math.floor(diffDay / 365);

  if (diffSec < 60) return '刚刚';
  if (diffMin < 60) return `${diffMin} 分钟前`;
  if (diffHr < 24) return `${diffHr} 小时前`;
  if (diffDay < 30) return `${diffDay} 天前`;
  if (diffMon < 12) return `${diffMon} 个月前`;
  return `${diffYr} 年前`;
}

// ---------------------------------------------------------------------------
// Page
// ---------------------------------------------------------------------------

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ owner: string; name: string }>;
}) {
  const { owner, name } = await params;

  let data: AnalyzeResponse | null = null;
  let error: string | null = null;
  let errorStatus: number | null = null;

  try {
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
    const res = await fetch(`${baseUrl}/api/analyze`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ owner, repo: name }),
      // Don't cache — every visit should get fresh data
      cache: 'no-store',
    });

    if (!res.ok) {
      errorStatus = res.status;
      const body = await res.json().catch(() => ({}));
      error = (body as { error?: string }).error || `请求失败 (${res.status})`;
    } else {
      data = (await res.json()) as AnalyzeResponse;
    }
  } catch (e) {
    error = '无法连接到服务器，请检查网络后重试';
    console.error('Project detail fetch error:', e);
  }

  // ---- Error State --------------------------------------------------------
  if (error || !data) {
    const isNotFound = errorStatus === 404;
    return (
      <div className="mx-auto max-w-5xl px-4 py-16 text-center">
        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-gray-100">
          <svg className="h-10 w-10 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            {isNotFound ? (
              <path strokeLinecap="round" strokeLinejoin="round" d="M9.172 16.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            ) : (
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
            )}
          </svg>
        </div>
        <h2 className="mb-2 text-xl font-semibold text-gray-800">
          {isNotFound ? '项目未找到' : '加载失败'}
        </h2>
        <p className="mb-6 text-gray-500">
          {isNotFound
            ? `仓库 ${owner}/${name} 不存在或已被删除`
            : error}
        </p>
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-lg bg-[#1677FF] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#1677FF]/90"
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          返回首页
        </Link>
      </div>
    );
  }

  const { repo, summary, safety } = data;

  // ---- Normal State -------------------------------------------------------
  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      {/* ================================================================ */}
      {/* 1. Header                                                        */}
      {/* ================================================================ */}
      <header className="mb-8">
        <div className="mb-2 flex flex-wrap items-center gap-3">
          <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
            {repo.full_name}
          </h1>
          {repo.archived && (
            <span className="rounded-full bg-yellow-100 px-2.5 py-0.5 text-xs font-semibold text-yellow-700">
              已归档
            </span>
          )}
          {repo.is_new && (
            <span className="rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-semibold text-green-700">
              新项目
            </span>
          )}
        </div>

        <div className="mb-3 flex flex-wrap items-center gap-2 text-sm">
          {/* Star count */}
          <span className="inline-flex items-center gap-1 text-gray-600">
            <svg className="h-4 w-4 text-yellow-500" fill="currentColor" viewBox="0 0 24 24">
              <path fillRule="evenodd" d="M10.788 3.21c.448-1.077 1.976-1.077 2.424 0l2.082 5.007 5.404.433c1.164.093 1.636 1.545.749 2.305l-4.117 3.527 1.257 5.273c.271 1.136-.964 2.033-1.96 1.425L12 18.354 7.373 21.18c-.996.608-2.231-.29-1.96-1.425l1.257-5.273-4.117-3.527c-.887-.76-.415-2.212.749-2.305l5.404-.433 2.082-5.006z" clipRule="evenodd" />
            </svg>
            {formatNumber(repo.stargazers_count)}
          </span>

          {/* Fork count */}
          <span className="inline-flex items-center gap-1 text-gray-600">
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 15L12 18.75 15.75 15m-7.5-6L12 5.25 15.75 9" />
            </svg>
            {formatNumber(repo.forks_count)}
          </span>

          {/* Language badge */}
          {repo.language && (
            <span className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-700">
              <span className="h-2.5 w-2.5 rounded-full bg-[#1677FF]" />
              {repo.language}
            </span>
          )}

          {/* License badge */}
          {repo.license ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-700">
              <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.571-.598-3.751h-.152c-3.196 0-6.1-1.248-8.25-3.285z" />
              </svg>
              {repo.license.spdx_id}
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-2.5 py-0.5 text-xs font-medium text-red-600">
              无许可证
            </span>
          )}

          {/* GitHub link */}
          <a
            href={repo.html_url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-[#1677FF] hover:underline"
          >
            <svg className="h-3.5 w-3.5" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
            </svg>
            GitHub
          </a>
        </div>
      </header>

      {/* ================================================================ */}
      {/* 2. AI Summary Card                                               */}
      {/* ================================================================ */}
      <section className="mb-6">
        <Suspense
          fallback={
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
            </div>
          }
        >
          <AISummaryCard summary={summary} loading={false} owner={owner} name={name} />
        </Suspense>
      </section>

      {/* ================================================================ */}
      {/* 3. Safety Score Banner                                           */}
      {/* ================================================================ */}
      <section className="mb-6">
        <SafetyBadge report={safety} />
      </section>

      {/* ================================================================ */}
      {/* 4. Quick Start Section                                           */}
      {/* ================================================================ */}
      {summary.quick_start && (
        <section className="mb-6">
          <div className="rounded-2xl border border-gray-800 bg-gray-900 p-6 shadow-sm">
            <h2 className="mb-3 flex items-center gap-2 text-sm font-semibold text-gray-300">
              <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M8 9l3 3-3 3m5 0h3M5 20h14a2 2 0 002-2V6a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              快速上手
            </h2>
            <pre className="overflow-x-auto rounded-lg bg-gray-950 p-4 text-sm leading-relaxed text-green-400">
              <code>{summary.quick_start}</code>
            </pre>
          </div>
        </section>
      )}

      {/* ================================================================ */}
      {/* 5. Info Grid                                                     */}
      {/* ================================================================ */}
      <section className="mb-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left column: Description, Topics, Stats */}
        <div className="space-y-5 lg:col-span-2">
          {/* Description */}
          {repo.description && (
            <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
              <h3 className="mb-2 text-sm font-semibold text-gray-500">项目描述</h3>
              <p className="text-sm leading-relaxed text-gray-700">{repo.description}</p>
            </div>
          )}

          {/* Topics */}
          {repo.topics.length > 0 && (
            <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
              <h3 className="mb-2 text-sm font-semibold text-gray-500">技术标签</h3>
              <div className="flex flex-wrap gap-2">
                {repo.topics.map((topic) => (
                  <Link
                    key={topic}
                    href={`/?topic=${encodeURIComponent(topic)}`}
                    className="rounded-full bg-[#1677FF]/10 px-3 py-1 text-xs font-medium text-[#1677FF] transition-colors hover:bg-[#1677FF]/20"
                  >
                    {topic}
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Stats */}
          <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
            <h3 className="mb-3 text-sm font-semibold text-gray-500">项目统计</h3>
            <div className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-3">
              <StatItem icon={StarIcon} label="星标" value={formatNumber(repo.stargazers_count)} />
              <StatItem icon={ForkIcon} label="复刻" value={formatNumber(repo.forks_count)} />
              <StatItem icon={IssueIcon} label="开放议题" value={formatNumber(repo.open_issues_count)} />
              <StatItem label="创建于" value={new Date(repo.created_at).toLocaleDateString('zh-CN')} />
              <StatItem label="最后更新" value={relativeTime(repo.updated_at)} />
              <StatItem label="最后推送" value={relativeTime(repo.pushed_at)} />
            </div>
          </div>
        </div>

        {/* Right column: Suitable / Not suitable / Caveats */}
        <div className="space-y-4">
          {summary.suitable_for.length > 0 && (
            <div className="rounded-2xl border border-green-200 bg-green-50/50 p-4">
              <h3 className="mb-2 text-sm font-semibold text-green-700">适用场景</h3>
              <ul className="space-y-1.5">
                {summary.suitable_for.map((s, i) => (
                  <li key={i} className="flex items-start gap-2 text-xs text-green-800">
                    <svg className="mt-0.5 h-3.5 w-3.5 shrink-0 text-green-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                    </svg>
                    {s}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {summary.not_suitable_for.length > 0 && (
            <div className="rounded-2xl border border-red-200 bg-red-50/50 p-4">
              <h3 className="mb-2 text-sm font-semibold text-red-700">不适用场景</h3>
              <ul className="space-y-1.5">
                {summary.not_suitable_for.map((s, i) => (
                  <li key={i} className="flex items-start gap-2 text-xs text-red-800">
                    <svg className="mt-0.5 h-3.5 w-3.5 shrink-0 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                    {s}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {summary.caveats.length > 0 && (
            <div className="rounded-2xl border border-yellow-200 bg-yellow-50/50 p-4">
              <h3 className="mb-2 text-sm font-semibold text-yellow-700">注意事项</h3>
              <ul className="space-y-1.5">
                {summary.caveats.map((c, i) => (
                  <li key={i} className="flex items-start gap-2 text-xs text-yellow-800">
                    <svg className="mt-0.5 h-3.5 w-3.5 shrink-0 text-yellow-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v3.75m9-.75a9 9 0 11-18 0 9 9 0 0118 0zm-9 3.75h.008v.008H12v-.008z" />
                    </svg>
                    {c}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </section>

      {/* ================================================================ */}
      {/* 6. Actions Bar                                                   */}
      {/* ================================================================ */}
      <section className="mb-8 rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
        <ActionsBar
          htmlUrl={repo.html_url}
          cloneUrl={repo.html_url}
          stargazersCount={repo.stargazers_count}
        />
      </section>

      {/* ================================================================ */}
      {/* 7. Similar Projects (placeholder)                                */}
      {/* ================================================================ */}
      <section>
        <h2 className="mb-4 text-lg font-semibold text-gray-900">相似项目推荐</h2>
        <div className="rounded-2xl border border-dashed border-gray-300 bg-gray-50 p-8 text-center">
          <svg className="mx-auto mb-3 h-10 w-10 text-gray-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-5.197-5.197m0 0A7.5 7.5 0 105.196 5.196a7.5 7.5 0 0010.607 10.607z" />
          </svg>
          <p className="text-sm text-gray-400">相似项目推荐功能即将上线，敬请期待</p>
        </div>
      </section>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Mini stat component (server)
// ---------------------------------------------------------------------------

function StatItem({
  icon: Icon,
  label,
  value,
}: {
  icon?: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center gap-2">
      {Icon && <Icon className="h-4 w-4 shrink-0 text-gray-400" />}
      <span className="text-gray-500">{label}</span>
      <span className="ml-auto font-medium text-gray-800">{value}</span>
    </div>
  );
}

// Tiny inline SVG components
function StarIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="currentColor" viewBox="0 0 24 24">
      <path fillRule="evenodd" d="M10.788 3.21c.448-1.077 1.976-1.077 2.424 0l2.082 5.007 5.404.433c1.164.093 1.636 1.545.749 2.305l-4.117 3.527 1.257 5.273c.271 1.136-.964 2.033-1.96 1.425L12 18.354 7.373 21.18c-.996.608-2.231-.29-1.96-1.425l1.257-5.273-4.117-3.527c-.887-.76-.415-2.212.749-2.305l5.404-.433 2.082-5.006z" clipRule="evenodd" />
    </svg>
  );
}

function ForkIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M8.25 15L12 18.75 15.75 15m-7.5-6L12 5.25 15.75 9" />
    </svg>
  );
}

function IssueIcon({ className }: { className?: string }) {
  return (
    <svg className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9.879 7.519c1.171-1.025 3.071-1.025 4.242 0 1.172 1.025 1.172 2.687 0 3.712-.203.179-.43.326-.67.442-.745.361-1.45.999-1.45 1.827v.75M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9 5.25h.008v.008H12v-.008z" />
    </svg>
  );
}
