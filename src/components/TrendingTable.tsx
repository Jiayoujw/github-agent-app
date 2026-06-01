'use client';

import Link from 'next/link';
import type { Repo } from '@/types';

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
  return colors[lang || ''] || '#5A6290';
}

function SkeletonRow() {
  return (
    <tr className="border-b" style={{ borderColor: 'rgba(0,212,255,0.06)' }}>
      <td className="px-4 py-4"><div className="skeleton-shimmer h-4 w-6 rounded" /></td>
      <td className="px-4 py-4"><div className="skeleton-shimmer h-4 w-48 rounded" /></td>
      <td className="px-4 py-4 text-right"><div className="skeleton-shimmer h-4 w-14 rounded ml-auto" /></td>
      <td className="px-4 py-4"><div className="skeleton-shimmer h-4 w-20 rounded" /></td>
      <td className="px-4 py-4"><div className="skeleton-shimmer h-4 w-40 rounded" /></td>
    </tr>
  );
}

export default function TrendingTable({ repos, loading }: { repos: Repo[]; loading: boolean }) {
  if (loading) {
    return (
      <div className="glow-panel rounded-xl overflow-hidden">
        <table className="w-full text-sm"><tbody>{Array.from({ length: 5 }).map((_, i) => <SkeletonRow key={i} />)}</tbody></table>
      </div>
    );
  }

  if (!repos?.length) {
    return (
      <div className="glow-panel rounded-xl p-20 text-center">
        <div className="font-mono text-4xl text-[#5A6290] mb-4">◉</div>
        <p className="font-mono text-sm text-[#5A6290]">没有找到匹配项目</p>
        <p className="font-mono text-xs text-[#5A6290] mt-1">调整筛选条件试试</p>
      </div>
    );
  }

  return (
    <div className="glow-panel rounded-xl overflow-hidden stagger-reveal">
      {/* Desktop Table */}
      <div className="hidden md:block overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-left text-xs font-semibold tracking-widest uppercase" style={{ background: 'rgba(0,212,255,0.04)', color: '#5A6290' }}>
              <th className="px-5 py-3.5 w-12">#</th>
              <th className="px-5 py-3.5">项目</th>
              <th className="px-5 py-3.5 w-24 text-right">Stars</th>
              <th className="px-5 py-3.5 w-24">语言</th>
              <th className="px-5 py-3.5">趋势分析</th>
            </tr>
          </thead>
          <tbody>
            {repos.map((repo, i) => (
              <tr key={repo.full_name} className="group transition-all duration-200"
                style={{ borderBottom: '1px solid rgba(0,212,255,0.05)' }}
                onMouseEnter={e => e.currentTarget.style.background = 'rgba(0,212,255,0.03)'}
                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
              >
                {/* Rank */}
                <td className="px-5 py-4">
                  <span className="font-mono text-xs font-semibold" style={{ color: i < 3 ? '#00D4FF' : '#5A6290' }}>
                    {String(i + 1).padStart(2, '0')}
                  </span>
                </td>
                {/* Name + Desc */}
                <td className="px-5 py-4">
                  <div className="flex items-center gap-2">
                    <Link href={`/project/${repo.owner}/${repo.name}`}
                      className="font-semibold text-sm hover:underline" style={{ color: '#E8ECFF' }}>
                      {repo.owner}/<span style={{ color: '#00D4FF' }}>{repo.name}</span>
                    </Link>
                    {repo.is_new && (
                      <span className="font-mono text-[10px] px-1.5 py-0.5 rounded font-semibold"
                        style={{ background: 'rgba(0,255,136,0.1)', color: '#00FF88', border: '1px solid rgba(0,255,136,0.2)' }}>NEW</span>
                    )}
                  </div>
                  <p className="mt-1 text-xs line-clamp-2" style={{ color: '#8B93C0' }}>
                    {repo.description || '暂无描述'}
                  </p>
                  {repo.topics?.length > 0 && (
                    <div className="mt-1.5 flex flex-wrap gap-1">
                      {repo.topics.slice(0, 4).map(t => (
                        <span key={t} className="font-mono text-[10px] px-2 py-0.5 rounded-full"
                          style={{ background: 'rgba(0,212,255,0.06)', color: '#00D4FF', border: '1px solid rgba(0,212,255,0.1)' }}>{t}</span>
                      ))}
                    </div>
                  )}
                </td>
                {/* Stars */}
                <td className="px-5 py-4 text-right">
                  <span className="inline-flex items-center gap-1 text-xs font-semibold" style={{ color: '#FFB800' }}>
                    ⭐ {formatStars(repo.stargazers_count)}
                  </span>
                </td>
                {/* Language */}
                <td className="px-5 py-4">
                  {repo.language ? (
                    <span className="inline-flex items-center gap-1.5 text-xs" style={{ color: '#8B93C0' }}>
                      <span className="inline-block w-2.5 h-2.5 rounded-full" style={{ background: languageColor(repo.language) }} />
                      {repo.language}
                    </span>
                  ) : <span className="text-xs text-[#5A6290]">-</span>}
                </td>
                {/* Why Trending */}
                <td className="px-5 py-4">
                  <span className="text-xs" style={{ color: repo.why_trending ? '#8B93C0' : '#5A6290' }}>
                    {repo.why_trending || '暂无分析'}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Cards */}
      <div className="flex flex-col gap-3 md:hidden p-4">
        {repos.map((repo, i) => (
          <Link key={repo.full_name} href={`/project/${repo.owner}/${repo.name}`}
            className="block p-4 rounded-xl transition-all glow-border"
            style={{ background: 'rgba(17,22,56,0.6)' }}>
            <div className="flex items-start justify-between">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs" style={{ color: i < 3 ? '#00D4FF' : '#5A6290' }}>
                    #{String(i + 1).padStart(2, '0')}
                  </span>
                  <span className="font-semibold text-sm truncate" style={{ color: '#E8ECFF' }}>
                    {repo.owner}/<span style={{ color: '#00D4FF' }}>{repo.name}</span>
                  </span>
                </div>
                <p className="mt-1 text-xs line-clamp-2" style={{ color: '#8B93C0' }}>
                  {repo.description || '暂无描述'}
                </p>
              </div>
              <span className="ml-2 shrink-0 text-xs font-semibold" style={{ color: '#FFB800' }}>⭐ {formatStars(repo.stargazers_count)}</span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
