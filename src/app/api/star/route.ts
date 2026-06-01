import { NextRequest, NextResponse } from 'next/server';

const GITHUB_API = 'https://api.github.com';

export async function POST(request: NextRequest) {
  try {
    const token = process.env.GITHUB_TOKEN;
    if (!token) {
      return NextResponse.json(
        { error: 'GitHub token not configured. Set GITHUB_TOKEN in environment variables.' },
        { status: 401 }
      );
    }

    const body = await request.json();
    const { owner, repo } = body as { owner?: string; repo?: string };

    if (!owner || !repo) {
      return NextResponse.json(
        { error: 'Missing required fields: owner, repo' },
        { status: 400 }
      );
    }

    if (typeof owner !== 'string' || typeof repo !== 'string') {
      return NextResponse.json(
        { error: 'owner and repo must be strings' },
        { status: 400 }
      );
    }

    const trimmedOwner = owner.trim();
    const trimmedRepo = repo.trim();

    if (!trimmedOwner || !trimmedRepo) {
      return NextResponse.json(
        { error: 'owner and repo cannot be empty' },
        { status: 400 }
      );
    }

    // Star the repository using GitHub REST API
    const res = await fetch(
      `${GITHUB_API}/user/starred/${encodeURIComponent(trimmedOwner)}/${encodeURIComponent(trimmedRepo)}`,
      {
        method: 'PUT',
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: 'application/vnd.github.v3+json',
          'Content-Length': '0',
        },
      }
    );

    if (!res.ok) {
      if (res.status === 401) {
        return NextResponse.json(
          { error: 'GitHub authentication failed. Check your GITHUB_TOKEN.', success: false, starred: false },
          { status: 401 }
        );
      }
      if (res.status === 404) {
        return NextResponse.json(
          { error: 'Repository not found', success: false, starred: false },
          { status: 404 }
        );
      }
      if (res.status === 403) {
        return NextResponse.json(
          { error: 'Rate limited or insufficient permissions', success: false, starred: false },
          { status: 403 }
        );
      }
      const errBody = await res.text().catch(() => '');
      console.error(`GitHub star API error (${res.status}):`, errBody);
      return NextResponse.json(
        { error: `GitHub API error: ${res.status}`, success: false, starred: false },
        { status: res.status }
      );
    }

    // 204 No Content means success
    return NextResponse.json({ success: true, starred: true });
  } catch (error) {
    console.error('Star API error:', error);
    if (error instanceof SyntaxError) {
      return NextResponse.json(
        { error: 'Invalid JSON in request body' },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: 'Failed to star repository' },
      { status: 500 }
    );
  }
}
