import { Suspense } from 'react';
import type { Metadata } from 'next';
import { fetchTrendingRepos } from '@/lib/github';
import type { Repo } from '@/types';
import SearchBar from '@/components/SearchBar';
import TrendingTable from '@/components/TrendingTable';

export const metadata: Metadata = {
  title: 'GH Agent — GitHub 热门项目',
  description: '发现 GitHub 上最热门的开源项目，AI 驱动的技术雷达',
};

interface HomePageProps {
  searchParams: Promise<{ language?: string; topic?: string; since?: string }>;
}

export default async function HomePage({ searchParams }: HomePageProps) {
  const params = await searchParams;
  const language = params.language || undefined;
  const topic = params.topic || undefined;
  const since = (params.since as 'daily' | 'weekly' | 'monthly') || 'weekly';

  let repos: Repo[] = [];
  let error = false;

  try {
    repos = await fetchTrendingRepos({ language, topic, since, limit: 15 });
  } catch {
    error = true;
  }

  return (
    <div className="space-y-6">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-2xl p-8" style={{
        background: 'linear-gradient(135deg, rgba(0,212,255,0.06) 0%, rgba(123,97,255,0.04) 50%, rgba(0,255,200,0.03) 100%)',
        border: '1px solid rgba(0,212,255,0.1)',
      }}>
        <div className="absolute top-0 right-0 w-64 h-64 opacity-10" style={{ background: 'radial-gradient(circle, #00D4FF, transparent)' }} />
        <h1 className="font-display text-2xl font-bold tracking-wider glow-text relative z-10">
          GITHUB RADAR_
        </h1>
        <p className="mt-2 text-sm text-[#8B93C0] tracking-wide relative z-10" style={{ fontFamily: 'var(--font-body)' }}>
          AI 驱动的技术雷达 · {since === 'daily' ? '今日' : since === 'weekly' ? '本周' : '本月'}趋势
        </p>
      </section>

      {/* Filter Bar */}
      <Suspense fallback={<div className="h-10 skeleton-shimmer rounded-lg" />}>
        <SearchBar initialLanguage={language} initialTopic={topic} initialSince={since} />
      </Suspense>

      {/* Trending List */}
      {error ? (
        <div className="text-center py-16">
          <div className="font-mono text-4xl text-[#FF3D57] mb-4">⚠</div>
          <p className="text-[#8B93C0] font-mono text-sm">GitHub API 请求超限，请稍后重试</p>
        </div>
      ) : (
        <TrendingTable repos={repos} loading={false} />
      )}
    </div>
  );
}
