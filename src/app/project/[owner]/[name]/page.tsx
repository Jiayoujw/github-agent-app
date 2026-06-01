import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import {
  Star,
  GitFork,
  ExternalLink,
  ArrowLeft,
  Languages,
  Clock,
  AlertCircle,
  BookOpen,
} from 'lucide-react';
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
    title: `${owner}/${name} - GitHub Agent`,
    description: `View project details, AI analysis, and safety assessment for ${owner}/${name}`,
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
  const diffSec = Math.floor((now - then) / 1000);
  const diffMin = Math.floor(diffSec / 60);
  const diffHr = Math.floor(diffMin / 60);
  const diffDay = Math.floor(diffHr / 24);
  const diffMon = Math.floor(diffDay / 30);
  const diffYr = Math.floor(diffDay / 365);

  if (diffSec < 60) return 'just now';
  if (diffMin < 60) return `${diffMin} min ago`;
  if (diffHr < 24) return `${diffHr} hr ago`;
  if (diffDay < 30) return `${diffDay} days ago`;
  if (diffMon < 12) return `${diffMon} months ago`;
  return `${diffYr} years ago`;
}

// ---------------------------------------------------------------------------
// Skeleton for Suspense fallback
// ---------------------------------------------------------------------------

function AISummarySkeleton() {
  return (
    <div className="card-dark p-6 rounded-xl">
      <div className="mb-4 h-7 w-3/5 skeleton-shimmer rounded-lg" />
      <div className="space-y-3 mb-4">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="flex items-center gap-3">
            <div className="h-5 w-5 rounded-full skeleton-shimmer" />
            <div className="h-4 flex-1 skeleton-shimmer rounded" />
          </div>
        ))}
      </div>
      <div className="flex gap-2 mb-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-6 w-16 skeleton-shimmer rounded-full" />
        ))}
      </div>
      <div className="h-3 w-full skeleton-shimmer rounded" />
    </div>
  );
}

// ---------------------------------------------------------------------------
// StatItem sub-component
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
    <div className="flex items-center gap-2 text-sm">
      {Icon && <Icon className="h-4 w-4 shrink-0 text-muted" />}
      <span className="text-muted">{label}</span>
      <span className="ml-auto font-medium text-text">{value}</span>
    </div>
  );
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
      cache: 'no-store',
    });

    if (!res.ok) {
      errorStatus = res.status;
      const body = await res.json().catch(() => ({}));
      error = (body as { error?: string }).error || `Request failed (${res.status})`;
    } else {
      data = (await res.json()) as AnalyzeResponse;
    }
  } catch (e) {
    error = 'Unable to connect to server. Please check your network and try again.';
    console.error('Project detail fetch error:', e);
  }

  // ---- Error State ----------------------------------------------------------
  if (error || !data) {
    const isNotFound = errorStatus === 404;
    return (
      <div className="mx-auto max-w-5xl px-4 py-16 text-center">
        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-card border border-border">
          {isNotFound ? (
            <BookOpen className="h-10 w-10 text-muted" />
          ) : (
            <AlertCircle className="h-10 w-10 text-warning" />
          )}
        </div>
        <h2 className="mb-2 text-xl font-semibold text-text">
          {isNotFound ? 'Repository Not Found' : 'Failed to Load'}
        </h2>
        <p className="mb-6 text-muted max-w-md mx-auto">
          {isNotFound
            ? `The repository ${owner}/${name} does not exist or has been removed.`
            : error}
        </p>
        <div className="flex items-center justify-center gap-3">
          <Link
            href={`/project/${encodeURIComponent(owner)}/${encodeURIComponent(name)}`}
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-medium text-white hover:bg-primary/90 transition-colors duration-200 focus:ring-2 focus:ring-primary/50 cursor-pointer"
          >
            Retry
          </Link>
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-5 py-2.5 text-sm font-medium text-text hover:bg-accent transition-colors duration-200 focus:ring-2 focus:ring-primary/50 cursor-pointer"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Home
          </Link>
        </div>
      </div>
    );
  }

  const { repo, summary, safety } = data;

  // ---- Normal State ---------------------------------------------------------
  return (
    <div className="mx-auto max-w-5xl px-4 py-8">
      {/* ================================================================== */}
      {/* Back Button                                                        */}
      {/* ================================================================== */}
      <Link
        href="/"
        className="inline-flex items-center gap-2 text-muted hover:text-text text-sm mb-6 transition-colors duration-200 focus:ring-2 focus:ring-primary/50 rounded cursor-pointer"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to trending
      </Link>

      {/* ================================================================== */}
      {/* Header Card                                                        */}
      {/* ================================================================== */}
      <section className="card-dark p-6 rounded-xl mb-6">
        {/* Owner / Name row */}
        <div className="flex flex-wrap items-center gap-3 mb-3">
          <h1 className="text-2xl font-bold text-text sm:text-3xl">
            <span className="font-display">{repo.owner}</span>
            <span className="text-muted font-display">/</span>
            <span className="font-display">{repo.name}</span>
          </h1>
          <a
            href={repo.html_url}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-primary hover:text-primary/80 transition-colors duration-200 cursor-pointer"
            aria-label="View on GitHub"
          >
            <ExternalLink className="h-5 w-5" />
          </a>
          {repo.archived && (
            <span className="rounded-full bg-warning/15 px-2.5 py-0.5 text-xs font-semibold text-warning border border-warning/30">
              Archived
            </span>
          )}
          {repo.is_new && (
            <span className="rounded-full bg-success/15 px-2.5 py-0.5 text-xs font-semibold text-success border border-success/30">
              New
            </span>
          )}
        </div>

        {/* Stats row */}
        <div className="flex flex-wrap items-center gap-4 text-sm mb-3">
          <span className="inline-flex items-center gap-1.5 text-text">
            <Star className="h-4 w-4 text-warning" fill="currentColor" />
            {formatNumber(repo.stargazers_count)}
          </span>

          <span className="inline-flex items-center gap-1.5 text-text">
            <GitFork className="h-4 w-4 text-muted" />
            {formatNumber(repo.forks_count)}
          </span>

          {repo.language && (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-accent px-3 py-1 text-xs font-medium text-text">
              <Languages className="h-3.5 w-3.5 text-primary" />
              {repo.language}
            </span>
          )}

          {repo.license ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-accent px-3 py-1 text-xs font-medium text-text">
              <BookOpen className="h-3.5 w-3.5 text-success" />
              {repo.license.spdx_id}
            </span>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-danger/10 px-3 py-1 text-xs font-medium text-danger border border-danger/20">
              <AlertCircle className="h-3.5 w-3.5" />
              No License
            </span>
          )}
        </div>

        {/* Description */}
        {repo.description && (
          <p className="text-muted text-sm leading-relaxed">{repo.description}</p>
        )}
      </section>

      {/* ================================================================== */}
      {/* AI Summary Card                                                    */}
      {/* ================================================================== */}
      <section className="mb-6">
        <Suspense fallback={<AISummarySkeleton />}>
          <AISummaryCard summary={summary} loading={false} owner={owner} name={name} />
        </Suspense>
      </section>

      {/* ================================================================== */}
      {/* Safety Card                                                        */}
      {/* ================================================================== */}
      <section className="mb-6">
        <SafetyBadge report={safety} loading={false} />
      </section>

      {/* ================================================================== */}
      {/* Info Grid                                                          */}
      {/* ================================================================== */}
      <section className="mb-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Left column: Topics, Stats */}
        <div className="space-y-5 lg:col-span-2">
          {/* Topics */}
          {repo.topics.length > 0 && (
            <div className="card-dark p-5 rounded-xl">
              <h3 className="mb-3 text-sm font-semibold text-muted uppercase tracking-wide">
                Topics
              </h3>
              <div className="flex flex-wrap gap-2">
                {repo.topics.map((topic) => (
                  <Link
                    key={topic}
                    href={`/?topic=${encodeURIComponent(topic)}`}
                    className="rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary hover:bg-primary/20 transition-colors duration-200 focus:ring-2 focus:ring-primary/50 cursor-pointer"
                  >
                    {topic}
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Stats */}
          <div className="card-dark p-5 rounded-xl">
            <h3 className="mb-3 text-sm font-semibold text-muted uppercase tracking-wide">
              Project Stats
            </h3>
            <div className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-3">
              <StatItem icon={Star} label="Stars" value={formatNumber(repo.stargazers_count)} />
              <StatItem icon={GitFork} label="Forks" value={formatNumber(repo.forks_count)} />
              <StatItem
                icon={AlertCircle}
                label="Open Issues"
                value={formatNumber(repo.open_issues_count)}
              />
              <StatItem
                icon={Clock}
                label="Created"
                value={new Date(repo.created_at).toLocaleDateString('en-US')}
              />
              <StatItem icon={Clock} label="Updated" value={relativeTime(repo.updated_at)} />
              <StatItem icon={Clock} label="Pushed" value={relativeTime(repo.pushed_at)} />
            </div>
          </div>
        </div>

        {/* Right column: Suitable / Not suitable / Caveats */}
        <div className="space-y-4">
          {summary.suitable_for.length > 0 && (
            <div className="rounded-xl border border-success/30 bg-success/5 p-4">
              <h3 className="mb-2 text-sm font-semibold text-success">Suitable For</h3>
              <ul className="space-y-1.5">
                {summary.suitable_for.map((s, i) => (
                  <li key={i} className="flex items-start gap-2 text-xs text-success/90">
                    <CheckIcon />
                    {s}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {summary.not_suitable_for.length > 0 && (
            <div className="rounded-xl border border-danger/30 bg-danger/5 p-4">
              <h3 className="mb-2 text-sm font-semibold text-danger">Not Suitable For</h3>
              <ul className="space-y-1.5">
                {summary.not_suitable_for.map((s, i) => (
                  <li key={i} className="flex items-start gap-2 text-xs text-danger/90">
                    <XIcon />
                    {s}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {summary.caveats.length > 0 && (
            <div className="rounded-xl border border-warning/30 bg-warning/5 p-4">
              <h3 className="mb-2 text-sm font-semibold text-warning">Caveats</h3>
              <ul className="space-y-1.5">
                {summary.caveats.map((c, i) => (
                  <li key={i} className="flex items-start gap-2 text-xs text-warning/90">
                    <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-warning" />
                    {c}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </section>

      {/* ================================================================== */}
      {/* Actions Bar                                                        */}
      {/* ================================================================== */}
      <section className="card-dark p-5 rounded-xl mb-8">
        <ActionsBar
          htmlUrl={repo.html_url}
          cloneUrl={repo.html_url}
          stargazersCount={repo.stargazers_count}
        />
      </section>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Tiny inline SVG icons used only in the right column (server-safe)
// ---------------------------------------------------------------------------

function CheckIcon() {
  return (
    <svg
      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-success"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2.5}
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
    </svg>
  );
}

function XIcon() {
  return (
    <svg
      className="mt-0.5 h-3.5 w-3.5 shrink-0 text-danger"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth={2.5}
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
    </svg>
  );
}
