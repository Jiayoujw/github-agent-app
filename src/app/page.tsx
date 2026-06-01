import { Suspense } from 'react';
import type { Metadata } from 'next';
import { fetchTrendingRepos } from '@/lib/github';
import { ts } from '@/lib/i18n';
import type { Repo } from '@/types';
import SearchBar from '@/components/SearchBar';
import TrendingTable from '@/components/TrendingTable';

export const metadata: Metadata = {
  title: 'GH Agent -- GitHub Trending',
  description: 'AI-powered GitHub tech radar. Discover noteworthy open-source projects.',
};

interface HomePageProps {
  searchParams: Promise<{ language?: string; topic?: string; since?: string; lang?: string }>;
}

export default async function HomePage({ searchParams }: HomePageProps) {
  const params = await searchParams;
  const language = params.language || undefined;
  const topic = params.topic || undefined;
  const since = (params.since as 'daily' | 'weekly' | 'monthly') || 'weekly';
  const lang = (params.lang === 'en' || params.lang === 'zh' ? params.lang : 'zh') as 'zh' | 'en';

  let repos: Repo[] = [];
  let error = false;

  try {
    repos = await fetchTrendingRepos({ language, topic, since, limit: 15 });
  } catch {
    error = true;
  }

  const sinceLabel = since === 'daily' ? ts('home.today', lang) : since === 'weekly' ? ts('home.week', lang) : ts('home.month', lang);

  return (
    <div className="space-y-8">
      {/* Hero */}
      <section
        className="rounded-xl p-8"
        style={{ background: '#1E293B', border: '1px solid #334155' }}
      >
        <h1 className="text-xl font-bold" style={{ color: '#F8FAFC' }}>
          <span
            style={{
              background: 'linear-gradient(135deg, #3B82F6 0%, #22C55E 100%)',
              backgroundSize: '200% auto',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}
          >
            {ts('home.title', lang)}
          </span>
          <span className="text-sm font-normal ml-3" style={{ color: '#94A3B8' }}>
            {sinceLabel}
          </span>
        </h1>
        <p className="text-sm mt-1" style={{ color: '#94A3B8' }}>
          {ts('home.subtitle', lang)}
        </p>
      </section>

      {/* Filters */}
      <Suspense fallback={
        <div className="h-10 skeleton-shimmer rounded-lg" />
      }>
        <SearchBar initialLanguage={language} initialTopic={topic} initialSince={since} />
      </Suspense>

      {/* Table or Error */}
      {error ? (
        <div
          className="rounded-xl p-16 text-center"
          style={{ background: '#1E293B', border: '1px solid rgba(239,68,68,0.2)' }}
        >
          <div
            className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4"
            style={{
              background: 'rgba(239,68,68,0.08)',
              border: '1px solid rgba(239,68,68,0.15)',
            }}
          >
            <span className="text-2xl font-bold" style={{ color: '#EF4444' }}>!</span>
          </div>
          <h3 className="text-base font-semibold mb-1" style={{ color: '#F8FAFC' }}>
            GitHub API rate limit exceeded
          </h3>
          <p className="text-sm" style={{ color: '#94A3B8' }}>
            Please wait a moment and try again. The API allows a limited number of requests per hour.
          </p>
        </div>
      ) : (
        <TrendingTable repos={repos} loading={false} />
      )}
    </div>
  );
}
