'use client';

import { useState, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Copy, Star, ExternalLink, Search } from 'lucide-react';
import type { Repo } from '@/types';

/* ---- helpers ---- */

function formatStars(count: number): string {
  if (count >= 1000) {
    const k = count / 1000;
    return k >= 10 ? `${Math.round(k)}k` : `${k.toFixed(1)}k`;
  }
  return count.toLocaleString();
}

function languageColor(lang: string | null): string {
  const colors: Record<string, string> = {
    TypeScript: '#3178c6', JavaScript: '#f1e05a', Python: '#3572A5',
    Rust: '#dea584', Go: '#00ADD8', Java: '#b07219', 'C++': '#f34b7d',
    C: '#555555', Ruby: '#701516', Swift: '#F05138', Kotlin: '#A97BFF',
  };
  return colors[lang || ''] || '#94A3B8';
}

/* ---- Rank Badge ---- */

function RankBadge({ rank }: { rank: number }) {
  if (rank === 1) {
    return (
      <span
        className="inline-flex items-center justify-center w-7 h-7 rounded-full font-mono text-xs font-bold"
        style={{
          background: 'linear-gradient(135deg, #FFD700 0%, #FFED4A 50%, #F0A500 100%)',
          color: '#1A1A1A',
          boxShadow: '0 0 12px rgba(255, 215, 0, 0.35)',
        }}
      >
        1
      </span>
    );
  }
  if (rank === 2) {
    return (
      <span
        className="inline-flex items-center justify-center w-7 h-7 rounded-full font-mono text-xs font-bold"
        style={{
          background: 'linear-gradient(135deg, #C0C0C0 0%, #E8E8E8 50%, #A0A0A0 100%)',
          color: '#1A1A1A',
          boxShadow: '0 0 10px rgba(192, 192, 192, 0.3)',
        }}
      >
        2
      </span>
    );
  }
  if (rank === 3) {
    return (
      <span
        className="inline-flex items-center justify-center w-7 h-7 rounded-full font-mono text-xs font-bold"
        style={{
          background: 'linear-gradient(135deg, #CD7F32 0%, #E8A960 50%, #A0522D 100%)',
          color: '#1A1A1A',
          boxShadow: '0 0 10px rgba(205, 127, 50, 0.3)',
        }}
      >
        3
      </span>
    );
  }
  return (
    <span className="font-mono text-xs font-semibold" style={{ color: '#64748B' }}>
      {String(rank).padStart(2, '0')}
    </span>
  );
}

/* ---- Skeleton Row ---- */

function SkeletonRow() {
  return (
    <tr style={{ borderBottom: '1px solid #334155' }}>
      <td className="px-6 py-5"><div className="skeleton-shimmer h-4 w-6 rounded" /></td>
      <td className="px-6 py-5"><div className="skeleton-shimmer h-4 w-48 rounded" /></td>
      <td className="px-6 py-5 text-right"><div className="skeleton-shimmer h-4 w-14 rounded ml-auto" /></td>
      <td className="px-6 py-5"><div className="skeleton-shimmer h-4 w-20 rounded" /></td>
      <td className="px-6 py-5"><div className="skeleton-shimmer h-4 w-40 rounded" /></td>
      <td className="px-2 py-4" />
    </tr>
  );
}

/* ---- Main Component ---- */

export default function TrendingTable({ repos, loading }: { repos: Repo[]; loading: boolean }) {
  const router = useRouter();
  const [copiedRepo, setCopiedRepo] = useState<string | null>(null);
  const [starredRepos, setStarredRepos] = useState<Set<string>>(new Set());
  const [starringRepo, setStarringRepo] = useState<string | null>(null);
  const [starToast, setStarToast] = useState<{ repo: string; action: 'starred' | 'unstarred' } | null>(null);
  const [starErrorToast, setStarErrorToast] = useState<string | null>(null);

  const handleCopy = useCallback(async (e: React.MouseEvent, fullName: string) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      await navigator.clipboard.writeText(`git clone https://github.com/${fullName}.git`);
      setCopiedRepo(fullName);
      setTimeout(() => setCopiedRepo(null), 2000);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = `git clone https://github.com/${fullName}.git`;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopiedRepo(fullName);
      setTimeout(() => setCopiedRepo(null), 2000);
    }
  }, []);

  const handleTopicClick = useCallback((e: React.MouseEvent, topic: string) => {
    e.preventDefault();
    e.stopPropagation();
    router.push(`/?topic=${encodeURIComponent(topic)}`);
  }, [router]);

  const handleStarToggle = useCallback(async (e: React.MouseEvent, owner: string, repoName: string) => {
    e.preventDefault();
    e.stopPropagation();
    const fullName = `${owner}/${repoName}`;
    const isCurrentlyStarred = starredRepos.has(fullName);

    // Optimistic update
    setStarredRepos((prev) => {
      const next = new Set(prev);
      if (isCurrentlyStarred) {
        next.delete(fullName);
      } else {
        next.add(fullName);
      }
      return next;
    });

    setStarringRepo(fullName);

    try {
      if (isCurrentlyStarred) {
        const res = await fetch('/api/unstar', {
          method: 'DELETE',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ owner, repo: repoName }),
        });
        const data = await res.json();
        if (!res.ok || !data.success) {
          // Revert on failure
          setStarredRepos((prev) => {
            const next = new Set(prev);
            next.add(fullName);
            return next;
          });
          setStarErrorToast('Failed to unstar');
        } else {
          setStarToast({ repo: fullName, action: 'unstarred' });
        }
      } else {
        const res = await fetch('/api/star', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ owner, repo: repoName }),
        });
        const data = await res.json();
        if (!res.ok || !data.success) {
          // Revert on failure
          setStarredRepos((prev) => {
            const next = new Set(prev);
            next.delete(fullName);
            return next;
          });
          setStarErrorToast('Failed to star');
        } else {
          setStarToast({ repo: fullName, action: 'starred' });
        }
      }
    } catch {
      // Revert on error
      setStarredRepos((prev) => {
        const next = new Set(prev);
        if (isCurrentlyStarred) {
          next.add(fullName);
        } else {
          next.delete(fullName);
        }
        return next;
      });
      setStarErrorToast('Failed to star');
    } finally {
      setStarringRepo(null);
      // Auto-dismiss toasts
      setTimeout(() => setStarToast(null), 2500);
      setTimeout(() => setStarErrorToast(null), 3000);
    }
  }, [starredRepos]);

  /* ---- Loading ---- */

  if (loading) {
    return (
      <div className="rounded-xl overflow-hidden" style={{ background: '#0F172A', border: '1px solid #334155' }}>
        <table className="w-full text-sm">
          <thead>
            <tr
              className="text-left text-xs font-semibold uppercase tracking-wider"
              style={{ background: '#1E293B', color: '#64748B' }}
            >
              <th className="px-6 py-4 w-12">#</th>
              <th className="px-6 py-4">Project</th>
              <th className="px-6 py-4 w-28 text-right">Stars</th>
              <th className="px-6 py-4 w-24">Language</th>
              <th className="px-6 py-4">Trending</th>
              <th className="px-3 py-3.5 w-10" />
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: 5 }).map((_, i) => (
              <SkeletonRow key={i} />
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  /* ---- Empty ---- */

  if (!repos?.length) {
    return (
      <div className="rounded-xl overflow-hidden" style={{ background: '#0F172A', border: '1px solid #334155' }}>
        <div className="flex flex-col items-center justify-center py-24 px-6 text-center">
          {/* Icon */}
          <div className="relative mb-8">
            <div
              className="w-24 h-24 rounded-2xl flex items-center justify-center"
              style={{
                background: 'linear-gradient(135deg, rgba(59,130,246,0.08) 0%, rgba(34,197,94,0.06) 100%)',
                border: '1px solid rgba(59,130,246,0.12)',
              }}
            >
              <Search className="w-12 h-12" style={{ color: '#3B82F6', opacity: 0.7 }} />
            </div>
            {/* Decorative dots */}
            <div
              className="absolute -top-2 -right-2 w-3 h-3 rounded-full"
              style={{ background: '#3B82F6', opacity: 0.3 }}
            />
            <div
              className="absolute -bottom-1 -left-1 w-2 h-2 rounded-full"
              style={{ background: '#22C55E', opacity: 0.3 }}
            />
          </div>

          <h3 className="text-base font-semibold mb-2" style={{ color: '#F8FAFC' }}>
            No matching projects found
          </h3>
          <p className="text-sm max-w-xs leading-relaxed" style={{ color: '#94A3B8' }}>
            No results for the current filters. Try adjusting the language, topic, or time range to discover something new.
          </p>

          {/* Action buttons */}
          <div className="flex flex-wrap gap-2 mt-6 justify-center">
            <button
              type="button"
              onClick={() => router.push('/')}
              className="px-4 py-2 rounded-lg text-xs font-medium transition-colors duration-200 cursor-pointer focus:ring-2 focus:ring-[#3B82F6] focus:outline-none"
              style={{
                background: 'rgba(59,130,246,0.1)',
                color: '#3B82F6',
                border: '1px solid rgba(59,130,246,0.2)',
              }}
            >
              Clear all filters
            </button>
            <button
              type="button"
              onClick={() => router.push('/?since=weekly')}
              className="px-4 py-2 rounded-lg text-xs font-medium transition-colors duration-200 cursor-pointer focus:ring-2 focus:ring-[#22C55E] focus:outline-none"
              style={{
                background: 'rgba(34,197,94,0.08)',
                color: '#22C55E',
                border: '1px solid rgba(34,197,94,0.15)',
              }}
            >
              View weekly trending
            </button>
          </div>
        </div>
      </div>
    );
  }

  /* ---- Data ---- */

  return (
    <div className="rounded-xl overflow-hidden" style={{ background: '#0F172A', border: '1px solid #334155' }}>
      {/* ============ Desktop Table ============ */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr
              className="text-left text-xs font-semibold uppercase tracking-wider"
              style={{ background: '#1E293B', color: '#64748B' }}
            >
              <th className="px-6 py-4 w-12">#</th>
              <th className="px-6 py-4">Project</th>
              <th className="px-6 py-4 w-28 text-right">Stars</th>
              <th className="px-6 py-4 w-24">Language</th>
              <th className="px-6 py-4">Trending</th>
              <th className="px-3 py-3.5 w-10" />
            </tr>
          </thead>
          <tbody>
            {repos.map((repo, i) => {
              const stars = formatStars(repo.stargazers_count);
              return (
                <tr
                  key={repo.full_name}
                  className="group"
                  style={{
                    borderBottom: '1px solid #334155',
                    transition: 'background 0.15s ease, box-shadow 0.15s ease, opacity 0.35s ease-out',
                    animation: `fade-in-up 0.35s ease-out forwards`,
                    animationDelay: `${i * 0.05}s`,
                    opacity: 0,
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = '#1E293B';
                    e.currentTarget.style.boxShadow = 'inset 2px 0 0 #3B82F6';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = 'transparent';
                    e.currentTarget.style.boxShadow = 'inset 0 0 0 transparent';
                  }}
                >
                  {/* Rank */}
                  <td className="px-6 py-5">
                    <RankBadge rank={i + 1} />
                  </td>

                  {/* Project name + description + topics */}
                  <td className="px-6 py-5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <Link
                        href={`/project/${repo.owner}/${repo.name}`}
                        className="font-semibold text-sm hover:underline cursor-pointer"
                        style={{ color: '#F8FAFC' }}
                      >
                        {repo.owner}/<span style={{ color: '#3B82F6' }}>{repo.name}</span>
                      </Link>
                      {repo.is_new && (
                        <span
                          className="font-mono text-[10px] px-1.5 py-0.5 rounded font-semibold"
                          style={{
                            background: 'rgba(34,197,94,0.1)',
                            color: '#22C55E',
                            border: '1px solid rgba(34,197,94,0.2)',
                          }}
                        >
                          NEW
                        </span>
                      )}
                      {/* Copy clone button -- visible on row hover (desktop) */}
                      <button
                        type="button"
                        onClick={(e) => handleCopy(e, repo.full_name)}
                        className="opacity-0 group-hover:opacity-100 transition-opacity duration-150 inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-mono cursor-pointer focus:ring-2 focus:ring-[#3B82F6] focus:outline-none"
                        style={{ background: 'rgba(59,130,246,0.08)', color: '#3B82F6' }}
                        title="Copy clone command"
                      >
                        <Copy className="w-3 h-3" />
                        Copy
                      </button>
                      {copiedRepo === repo.full_name && (
                        <span
                          className="font-mono text-[10px] px-1.5 py-0.5 rounded"
                          style={{ background: 'rgba(34,197,94,0.12)', color: '#22C55E' }}
                        >
                          Copied!
                        </span>
                      )}
                      {/* Star / Unstar toggle button */}
                      <button
                        type="button"
                        onClick={(e) => handleStarToggle(e, repo.owner, repo.name)}
                        disabled={starringRepo === repo.full_name}
                        className="opacity-0 group-hover:opacity-100 transition-opacity duration-150 inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-mono cursor-pointer focus:ring-2 focus:ring-[#F59E0B] focus:outline-none disabled:opacity-50 disabled:cursor-wait"
                        style={{
                          background: starredRepos.has(repo.full_name) ? 'rgba(245,158,11,0.12)' : 'rgba(245,158,11,0.06)',
                          color: starredRepos.has(repo.full_name) ? '#F59E0B' : '#94A3B8',
                        }}
                        title={starredRepos.has(repo.full_name) ? 'Unstar this repository' : 'Star this repository'}
                      >
                        <Star
                          className="w-3 h-3"
                          style={starredRepos.has(repo.full_name) ? { fill: '#F59E0B' } : undefined}
                        />
                        {starringRepo === repo.full_name ? '...' : starredRepos.has(repo.full_name) ? 'Unstar' : 'Star'}
                      </button>
                      {starToast?.repo === repo.full_name && (
                        <span
                          className="font-mono text-[10px] px-1.5 py-0.5 rounded"
                          style={{
                            background: starToast.action === 'starred' ? 'rgba(245,158,11,0.12)' : 'rgba(100,116,139,0.12)',
                            color: starToast.action === 'starred' ? '#F59E0B' : '#94A3B8',
                          }}
                        >
                          {starToast.action === 'starred' ? 'Starred!' : 'Unstarred!'}
                        </span>
                      )}
                    </div>

                    <p className="mt-1 text-xs line-clamp-2" style={{ color: '#94A3B8' }}>
                      {repo.description || 'No description'}
                    </p>

                    {repo.topics?.length > 0 && (
                      <div className="mt-1.5 flex flex-wrap gap-1.5">
                        {repo.topics.slice(0, 5).map((t) => (
                          <button
                            key={t}
                            type="button"
                            onClick={(e) => handleTopicClick(e, t)}
                            className="font-mono text-[10px] px-2 py-0.5 rounded-full cursor-pointer transition-all duration-200 focus:ring-2 focus:ring-[#3B82F6] focus:outline-none"
                            style={{
                              background: '#0F172A',
                              color: '#3B82F6',
                              border: '1px solid #334155',
                            }}
                            title={`Filter by topic: ${t}`}
                          >
                            {t}
                          </button>
                        ))}
                        {repo.topics.length > 5 && (
                          <span
                            className="font-mono text-[10px] px-2 py-0.5 rounded-full"
                            style={{ background: 'transparent', color: '#64748B' }}
                          >
                            +{repo.topics.length - 5}
                          </span>
                        )}
                      </div>
                    )}
                  </td>

                  {/* Stars */}
                  <td className="px-6 py-5 text-right">
                    <span
                      className="inline-flex items-center gap-1 text-xs font-semibold"
                      style={{ color: '#F59E0B' }}
                    >
                      <Star className="w-3.5 h-3.5" style={{ fill: '#F59E0B' }} />
                      {stars}
                    </span>
                  </td>

                  {/* Language */}
                  <td className="px-6 py-5">
                    {repo.language ? (
                      <span className="inline-flex items-center gap-1.5 text-xs" style={{ color: '#94A3B8' }}>
                        <span
                          className="inline-block w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ background: languageColor(repo.language) }}
                        />
                        {repo.language}
                      </span>
                    ) : (
                      <span className="text-xs" style={{ color: '#64748B' }}>-</span>
                    )}
                  </td>

                  {/* Why Trending */}
                  <td className="px-6 py-5">
                    <span className="text-xs" style={{ color: repo.why_trending ? '#94A3B8' : '#64748B' }}>
                      {repo.why_trending || 'No analysis'}
                    </span>
                  </td>

                  {/* External link */}
                  <td className="px-3 py-5">
                    <a
                      href={repo.html_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center opacity-0 group-hover:opacity-100 transition-opacity duration-150 cursor-pointer focus:ring-2 focus:ring-[#3B82F6] focus:outline-none"
                      style={{ color: '#64748B' }}
                      title="Open on GitHub"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* ============ Mobile Cards ============ */}
      <div className="flex flex-col gap-3 md:hidden p-4">
        {repos.map((repo, i) => {
          const stars = formatStars(repo.stargazers_count);
          return (
            <div
              key={repo.full_name}
              className="group relative rounded-xl transition-all duration-200"
              style={{
                background: '#0F172A',
                border: '1px solid #334155',
                animation: `fade-in-up 0.35s ease-out forwards`,
                animationDelay: `${i * 0.05}s`,
                opacity: 0,
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = '#3B82F6';
                e.currentTarget.style.boxShadow = '0 2px 12px rgba(59,130,246,0.1)';
                e.currentTarget.style.transform = 'translateY(-1px)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = '#334155';
                e.currentTarget.style.boxShadow = 'none';
                e.currentTarget.style.transform = 'translateY(0)';
              }}
            >
              {/* Top row: rank + name + stars */}
              <div className="flex items-start justify-between p-4 pb-2">
                <div className="flex items-center gap-2 min-w-0 flex-1">
                  <RankBadge rank={i + 1} />
                  <Link
                    href={`/project/${repo.owner}/${repo.name}`}
                    className="font-semibold text-sm truncate hover:underline cursor-pointer"
                    style={{ color: '#F8FAFC' }}
                  >
                    {repo.owner}/<span style={{ color: '#3B82F6' }}>{repo.name}</span>
                  </Link>
                  {repo.is_new && (
                    <span
                      className="font-mono text-[10px] px-1.5 py-0.5 rounded font-semibold shrink-0"
                      style={{
                        background: 'rgba(34,197,94,0.1)',
                        color: '#22C55E',
                        border: '1px solid rgba(34,197,94,0.2)',
                      }}
                    >
                      NEW
                    </span>
                  )}
                </div>
                <span
                  className="ml-2 shrink-0 text-xs font-semibold inline-flex items-center gap-1"
                  style={{ color: '#F59E0B' }}
                >
                  <Star className="w-3.5 h-3.5" style={{ fill: '#F59E0B' }} />
                  {stars}
                </span>
              </div>

              {/* Description */}
              <div className="px-4 pb-2">
                <p className="text-xs line-clamp-2" style={{ color: '#94A3B8' }}>
                  {repo.description || 'No description'}
                </p>
              </div>

              {/* Topics */}
              {repo.topics?.length > 0 && (
                <div className="px-4 pb-2 flex flex-wrap gap-1.5">
                  {repo.topics.slice(0, 4).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={(e) => handleTopicClick(e, t)}
                      className="font-mono text-[10px] px-2 py-0.5 rounded-full cursor-pointer transition-all duration-200 focus:ring-2 focus:ring-[#3B82F6] focus:outline-none"
                      style={{
                        background: '#0F172A',
                        color: '#3B82F6',
                        border: '1px solid #334155',
                      }}
                      title={`Filter by topic: ${t}`}
                    >
                      {t}
                    </button>
                  ))}
                </div>
              )}

              {/* Bottom row: language + trending reason + copy + link */}
              <div className="flex items-center justify-between px-4 pb-3 pt-1">
                <div className="flex items-center gap-3 flex-wrap">
                  {repo.language ? (
                    <span className="inline-flex items-center gap-1.5 text-xs" style={{ color: '#94A3B8' }}>
                      <span
                        className="inline-block w-2 h-2 rounded-full shrink-0"
                        style={{ background: languageColor(repo.language) }}
                      />
                      {repo.language}
                    </span>
                  ) : (
                    <span className="text-xs" style={{ color: '#64748B' }}>-</span>
                  )}
                  <span className="text-xs" style={{ color: repo.why_trending ? '#94A3B8' : '#64748B' }}>
                    {repo.why_trending || 'No analysis'}
                  </span>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={(e) => handleCopy(e, repo.full_name)}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded text-[10px] font-mono shrink-0 transition-colors duration-200 cursor-pointer focus:ring-2 focus:ring-[#3B82F6] focus:outline-none"
                    style={{
                      background: copiedRepo === repo.full_name ? 'rgba(34,197,94,0.12)' : 'rgba(59,130,246,0.06)',
                      color: copiedRepo === repo.full_name ? '#22C55E' : '#3B82F6',
                    }}
                    title="Copy clone command"
                  >
                    {copiedRepo === repo.full_name ? (
                      <>
                        <Copy className="w-3 h-3" />
                        Copied!
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" />
                        Copy
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={(e) => handleStarToggle(e, repo.owner, repo.name)}
                    disabled={starringRepo === repo.full_name}
                    className="inline-flex items-center gap-1 px-2 py-1 rounded text-[10px] font-mono shrink-0 transition-colors duration-200 cursor-pointer focus:ring-2 focus:ring-[#F59E0B] focus:outline-none disabled:opacity-50"
                    style={{
                      background: starredRepos.has(repo.full_name)
                        ? 'rgba(245,158,11,0.12)'
                        : starToast?.repo === repo.full_name && starToast?.action === 'starred'
                          ? 'rgba(245,158,11,0.12)'
                          : 'rgba(245,158,11,0.06)',
                      color: starredRepos.has(repo.full_name) ? '#F59E0B' : '#94A3B8',
                    }}
                    title={starredRepos.has(repo.full_name) ? 'Unstar this repository' : 'Star this repository'}
                  >
                    {starToast?.repo === repo.full_name ? (
                      <Star
                        className="w-3 h-3"
                        style={starToast.action === 'starred' ? { fill: '#F59E0B' } : undefined}
                      />
                    ) : (
                      <Star
                        className="w-3 h-3"
                        style={starredRepos.has(repo.full_name) ? { fill: '#F59E0B' } : undefined}
                      />
                    )}
                    {starringRepo === repo.full_name
                      ? '...'
                      : starToast?.repo === repo.full_name
                        ? starToast.action === 'starred'
                          ? 'Starred!'
                          : 'Unstarred!'
                        : starredRepos.has(repo.full_name)
                          ? 'Unstar'
                          : 'Star'}
                  </button>
                  <a
                    href={repo.html_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center shrink-0 transition-colors duration-200 cursor-pointer focus:ring-2 focus:ring-[#3B82F6] focus:outline-none"
                    style={{ color: '#64748B' }}
                    title="Open on GitHub"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* ============ Global Copy Toast ============ */}
      {copiedRepo && (
        <div
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-5 py-2.5 rounded-lg font-mono text-xs shadow-lg pointer-events-none inline-flex items-center gap-2"
          style={{
            background: 'rgba(34,197,94,0.15)',
            color: '#22C55E',
            border: '1px solid rgba(34,197,94,0.25)',
            backdropFilter: 'blur(8px)',
            animation: 'fade-in-up 0.2s ease-out',
          }}
        >
          <Copy className="w-3.5 h-3.5" />
          Clone command copied to clipboard
        </div>
      )}

      {/* ============ Global Star Toast ============ */}
      {starToast && (
        <div
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-5 py-2.5 rounded-lg font-mono text-xs shadow-lg pointer-events-none inline-flex items-center gap-2"
          style={{
            background: starToast.action === 'starred' ? 'rgba(245,158,11,0.15)' : 'rgba(100,116,139,0.15)',
            color: starToast.action === 'starred' ? '#F59E0B' : '#94A3B8',
            border: starToast.action === 'starred' ? '1px solid rgba(245,158,11,0.25)' : '1px solid rgba(100,116,139,0.25)',
            backdropFilter: 'blur(8px)',
            animation: 'fade-in-up 0.2s ease-out',
          }}
        >
          <Star
            className="w-3.5 h-3.5"
            style={starToast.action === 'starred' ? { fill: '#F59E0B' } : undefined}
          />
          {starToast.action === 'starred' ? `Starred ${starToast.repo}!` : `Unstarred ${starToast.repo}`}
        </div>
      )}

      {/* ============ Global Star Error Toast ============ */}
      {starErrorToast && (
        <div
          className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 px-5 py-2.5 rounded-lg font-mono text-xs shadow-lg pointer-events-none inline-flex items-center gap-2"
          style={{
            background: 'rgba(239,68,68,0.15)',
            color: '#EF4444',
            border: '1px solid rgba(239,68,68,0.25)',
            backdropFilter: 'blur(8px)',
            animation: 'fade-in-up 0.2s ease-out',
          }}
        >
          <Star className="w-3.5 h-3.5" />
          {starErrorToast}
        </div>
      )}
    </div>
  );
}
