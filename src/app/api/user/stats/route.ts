import { NextRequest, NextResponse } from 'next/server';
import { supabaseAdmin } from '@/lib/supabase';

export async function GET(request: NextRequest) {
  try {
    // Read the github_user cookie
    const cookieHeader = request.headers.get('cookie') || '';
    const match = cookieHeader.match(/(?:^|;\s*)github_user=([^;]*)/);
    const githubUser = match ? decodeURIComponent(match[1]) : null;

    if (!githubUser) {
      return NextResponse.json(
        { error: 'Not authenticated' },
        { status: 401 }
      );
    }

    // Query user_actions table for counts by action type
    const { data, error } = await supabaseAdmin
      .from('user_actions')
      .select('action_type')
      .eq('username', githubUser);

    if (error) {
      // Fallback: try the users table for starred_count
      const { data: userData, error: userError } = await supabaseAdmin
        .from('users')
        .select('starred_count')
        .eq('login', githubUser)
        .single();

      if (userError || !userData) {
        return NextResponse.json({
          starred: 0,
          compared: 0,
          analyzed: 0,
          watched: 0,
        });
      }

      return NextResponse.json({
        starred: userData.starred_count ?? 0,
        compared: 0,
        analyzed: 0,
        watched: 0,
      });
    }

    // Count actions by type
    let starred = 0;
    let compared = 0;
    let analyzed = 0;
    let watched = 0;

    for (const row of data) {
      switch (row.action_type) {
        case 'star':
          starred++;
          break;
        case 'compare':
          compared++;
          break;
        case 'analyze':
          analyzed++;
          break;
        case 'watch':
          watched++;
          break;
        default:
          break;
      }
    }

    return NextResponse.json({
      starred,
      compared,
      analyzed,
      watched,
    });
  } catch (error) {
    console.error('User stats API error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch user stats' },
      { status: 500 }
    );
  }
}
