import { NextRequest, NextResponse } from 'next/server';
import { getRepo, getReadme, getCommunityProfile, getSecurityAlerts } from '@/lib/github';
import { generateAISummary, generateSafetyReport } from '@/lib/deepseek';
import { supabaseAdmin } from '@/lib/supabase';
import type { Repo, AISummary, SafetyReport } from '@/types';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { owner, repo: repoName } = body as { owner?: string; repo?: string };

    // Validate input
    if (!owner || !repoName) {
      return NextResponse.json(
        { error: 'Missing required fields: owner, repo' },
        { status: 400 }
      );
    }

    if (typeof owner !== 'string' || typeof repoName !== 'string') {
      return NextResponse.json(
        { error: 'owner and repo must be strings' },
        { status: 400 }
      );
    }

    const trimmedOwner = owner.trim();
    const trimmedRepo = repoName.trim();

    if (!trimmedOwner || !trimmedRepo) {
      return NextResponse.json(
        { error: 'owner and repo cannot be empty' },
        { status: 400 }
      );
    }

    // Fetch all GitHub data in parallel
    const [repo, readme, communityProfile, securityAlerts] = await Promise.all([
      getRepo(trimmedOwner, trimmedRepo),
      getReadme(trimmedOwner, trimmedRepo),
      getCommunityProfile(trimmedOwner, trimmedRepo),
      getSecurityAlerts(trimmedOwner, trimmedRepo),
    ]);

    // Generate AI analysis (run in parallel for speed)
    const [summary, safety] = await Promise.all([
      generateAISummary(repo, readme),
      generateSafetyReport(repo, communityProfile, securityAlerts),
    ]);

    // Enrich repo with AI data
    const enrichedRepo: Repo = {
      ...repo,
      ai_summary: summary.one_liner,
      ai_tags: summary.tech_stack,
      safety_score: safety.score,
    };

    // Store in Supabase (best-effort, non-blocking)
    storeRepoAnalysis(enrichedRepo, summary, safety).catch((err) => {
      console.error('Supabase storage error:', err);
    });

    return NextResponse.json({
      repo: enrichedRepo,
      summary,
      safety,
    });
  } catch (error) {
    console.error('Analyze API error:', error);

    if (error instanceof Error && error.message.includes('GitHub API error: 404')) {
      return NextResponse.json(
        { error: 'Repository not found' },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { error: 'Failed to analyze repository' },
      { status: 500 }
    );
  }
}

async function storeRepoAnalysis(
  repo: Repo,
  summary: AISummary,
  safety: SafetyReport
): Promise<void> {
  const { error } = await supabaseAdmin.from('repos').upsert(
    {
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
      ai_summary: summary.one_liner,
      ai_tags: summary.tech_stack,
      safety_score: safety.score,
      is_new: repo.is_new,
      ai_full_summary: summary,
      safety_report: safety,
      cached_at: new Date().toISOString(),
    },
    { onConflict: 'full_name' }
  );

  if (error) {
    console.error('Supabase upsert error:', error);
  }
}
