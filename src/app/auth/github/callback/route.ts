import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';

const GITHUB_OAUTH_URL = 'https://github.com/login/oauth/access_token';
const GITHUB_USER_API = 'https://api.github.com/user';

interface GitHubAccessTokenResponse {
  access_token: string;
  token_type: string;
  scope: string;
  error?: string;
  error_description?: string;
}

interface GitHubUser {
  id: number;
  login: string;
  avatar_url: string;
  name: string | null;
  email: string | null;
  bio: string | null;
}

export async function GET(request: NextRequest) {
  const redirectBase = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';

  try {
    const { searchParams } = new URL(request.url);
    const code = searchParams.get('code');

    if (!code) {
      const errorMsg = searchParams.get('error_description') || 'Missing authorization code';
      return NextResponse.redirect(`${redirectBase}/?error=${encodeURIComponent(errorMsg)}`);
    }

    const clientId = process.env.GITHUB_CLIENT_ID;
    const clientSecret = process.env.GITHUB_CLIENT_SECRET;

    if (!clientId || !clientSecret) {
      console.error('Missing GitHub OAuth credentials');
      return NextResponse.redirect(`${redirectBase}/?error=Server configuration error`);
    }

    // Step 1: Exchange code for access token
    const tokenResponse = await fetch(GITHUB_OAUTH_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ client_id: clientId, client_secret: clientSecret, code }),
    });

    if (!tokenResponse.ok) {
      return NextResponse.redirect(`${redirectBase}/?error=OAuth token exchange failed`);
    }

    const tokenData: GitHubAccessTokenResponse = await tokenResponse.json();

    if (tokenData.error || !tokenData.access_token) {
      return NextResponse.redirect(`${redirectBase}/?error=${encodeURIComponent(tokenData.error_description || tokenData.error || 'OAuth failed')}`);
    }

    const accessToken = tokenData.access_token;

    // Step 2: Fetch user profile
    const userResponse = await fetch(GITHUB_USER_API, {
      headers: { Authorization: `Bearer ${accessToken}`, Accept: 'application/vnd.github.v3+json' },
    });

    if (!userResponse.ok) {
      return NextResponse.redirect(`${redirectBase}/?error=Failed to fetch user profile`);
    }

    const githubUser: GitHubUser = await userResponse.json();

    // Step 3: Upsert user in Supabase
    try {
      const { error: upsertError } = await supabaseAdmin.from('users').upsert(
        {
          github_uid: githubUser.id,
          login: githubUser.login,
          avatar_url: githubUser.avatar_url,
          email: githubUser.email,
          access_token: accessToken,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'github_uid' }
      );
      if (upsertError) console.error('Supabase upsert error:', upsertError);
    } catch (dbError) {
      console.error('Supabase storage error:', dbError);
    }

    // Step 4: Set cookies and redirect to dashboard
    const response = NextResponse.redirect(`${redirectBase}/dashboard`);

    response.cookies.set('github_user', githubUser.login, {
      httpOnly: false,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7,
      path: '/',
    });

    response.cookies.set('github_token', accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7,
      path: '/',
    });

    return response;
  } catch (error) {
    console.error('Auth callback error:', error);
    return NextResponse.redirect(`${redirectBase}/?error=Authentication failed`);
  }
}
