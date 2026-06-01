import { NextRequest, NextResponse } from 'next/server';
import { fetchTrendingRepos } from '@/lib/github';
import { generateTrendingReason } from '@/lib/deepseek';
import { supabaseAdmin } from '@/lib/supabase';
import type { Repo, TrendingFilters } from '@/types';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const language = searchParams.get('language') || undefined;
    const topic = searchParams.get('topic') || undefined;
    const since = searchParams.get('since') as TrendingFilters['since'] | undefined;

    // Validate since parameter
    if (since && !['daily', 'weekly', 'monthly'].includes(since)) {
      return NextResponse.json(
        { error: 'Invalid "since" parameter. Must be one of: daily, weekly, monthly' },
        { status: 400 }
      );
    }

    const filters: TrendingFilters = { language, topic, since };
    const repos = await fetchTrendingRepos(filters);

    // Generate trending reasons for each repo (in parallel with concurrency limit of 5)
    const reposWithReasons: Repo[] = [];
    const batchSize = 5;

    for (let i = 0; i < repos.length; i += batchSize) {
      const batch = repos.slice(i, i + batchSize);
      const batchResults = await Promise.all(
        batch.map(async (repo) => {
          try {
            const whyTrending = await generateTrendingReason(repo);
            return { ...repo, why_trending: whyTrending };
          } catch {
            // If AI fails for a single repo, still return it without a reason
            return { ...repo, why_trending: undefined };
          }
        })
      );
      reposWithReasons.push(...batchResults);
    }

    // Cache repos in Supabase (non-blocking, best-effort)
    cacheReposInSupabase(reposWithReasons).catch(() => {
      // Silently fail cache writes to avoid impacting the response
    });

    return NextResponse.json({ repos: reposWithReasons });
  } catch (error) {
    console.error('Trending API error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch trending repositories' },
      { status: 500 }
    );
  }
}

async function cacheReposInSupabase(repos: Repo[]): Promise<void> {
  if (!repos.length) return;

  const rows = repos.map((repo) => ({
    id: repo.id,
    full_name: repo.full_name,
    owner: repo.owner,
    name: repo.name,
    description: repo.description,
    html_url: repo.html_url,
    stargazers_count: repo.stargazers_count,
    forks_count: repo.forks_count,
    open_issues_count: repo.open_issues_count,
    language: repo.language,
    topics: repo.topics,
    license: repo.license,
    updated_at: repo.updated_at,
    created_at: repo.created_at,
    pushed_at: repo.pushed_at,
    archived: repo.archived,
    ai_summary: repo.ai_summary,
    ai_tags: repo.ai_tags,
    safety_score: repo.safety_score,
    why_trending: repo.why_trending,
    is_new: repo.is_new,
    cached_at: new Date().toISOString(),
  }));

  const { error } = await supabaseAdmin.from('repos').upsert(rows, {
    onConflict: 'full_name',
  });

  if (error) {
    console.error('Supabase cache error:', error);
  }
}
