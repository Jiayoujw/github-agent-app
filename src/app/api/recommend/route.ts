import { NextRequest, NextResponse } from 'next/server';
import { getUserStars, searchRepos } from '@/lib/github';
import { supabaseAdmin } from '@/lib/supabase';
import type { Repo } from '@/types';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const username = searchParams.get('username');

    // Validate input
    if (!username || typeof username !== 'string' || !username.trim()) {
      return NextResponse.json(
        { error: 'Missing or invalid "username" query parameter' },
        { status: 400 }
      );
    }

    const trimmedUsername = username.trim();

    // Fetch user's starred repos (up to 300, 3 pages)
    const starredRepos: Repo[] = [];
    for (let page = 1; page <= 3; page++) {
      const pageRepos = await getUserStars(trimmedUsername, page);
      if (pageRepos.length === 0) break;
      starredRepos.push(...pageRepos);
    }

    if (starredRepos.length === 0) {
      return NextResponse.json({
        interests: [],
        recommendations: [],
        message: 'No starred repositories found for this user',
      });
    }

    // Analyze interests: extract top languages and topics
    const langCount: Record<string, number> = {};
    const topicCount: Record<string, number> = {};

    for (const repo of starredRepos) {
      if (repo.language) {
        langCount[repo.language] = (langCount[repo.language] || 0) + 1;
      }
      for (const topic of repo.topics || []) {
        topicCount[topic] = (topicCount[topic] || 0) + 1;
      }
    }

    // Sort by frequency and pick top 5 of each
    const topLangs = Object.entries(langCount)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([lang]) => lang);

    const topTopics = Object.entries(topicCount)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([topic]) => topic);

    const interests = [...topLangs, ...topTopics];

    // Build search queries from extracted interests
    const queries = new Set<string>();
    for (const lang of topLangs.slice(0, 3)) {
      queries.add(`language:${lang}`);
    }
    for (const topic of topTopics.slice(0, 3)) {
      queries.add(`topic:${topic}`);
    }

    // Also add the top language + top topic combinations
    if (topLangs.length > 0 && topTopics.length > 0) {
      queries.add(`${topLangs[0]} ${topTopics[0]}`);
    }

    // Fallback: use the top language directly
    if (queries.size === 0 && topLangs.length > 0) {
      queries.add(topLangs[0]);
    }

    // Create a set of already-starred full_names for filtering
    const starredNames = new Set(starredRepos.map((r) => r.full_name));

    // Search for each query and collect results
    const recommendationsMap = new Map<string, Repo>();
    const queryArray = Array.from(queries);

    if (queryArray.length > 0) {
      const searchResults = await Promise.all(
        queryArray.map((q) =>
          searchRepos(q, 8).catch(() => [] as Repo[])
        )
      );

      for (const results of searchResults) {
        for (const repo of results) {
          // Filter out already-starred repos
          if (!starredNames.has(repo.full_name)) {
            recommendationsMap.set(repo.full_name, repo);
          }
        }
      }
    }

    // Deduplicate and limit to 20 recommendations
    const recommendations = Array.from(recommendationsMap.values()).slice(0, 20);

    // Cache user interests in Supabase (best-effort)
    cacheUserInterests(trimmedUsername, interests, starredRepos.length).catch(() => {});

    return NextResponse.json({ interests, recommendations });
  } catch (error) {
    console.error('Recommend API error:', error);
    return NextResponse.json(
      { error: 'Failed to generate recommendations' },
      { status: 500 }
    );
  }
}

async function cacheUserInterests(
  username: string,
  interests: string[],
  starredCount: number
): Promise<void> {
  const { error } = await supabaseAdmin.from('users').upsert(
    {
      login: username,
      interests,
      starred_count: starredCount,
      top_languages: interests.slice(0, 5),
      updated_at: new Date().toISOString(),
    },
    { onConflict: 'login' }
  );

  if (error) {
    console.error('Supabase user cache error:', error);
  }
}
