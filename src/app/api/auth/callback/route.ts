// ⚠️ 此路由已废弃，OAuth 回调已迁移至 /auth/github/callback
// 保留此重定向以兼容旧链接
import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  const url = new URL(request.url);
  const code = url.searchParams.get('code');
  const redirectBase = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
  if (code) {
    return NextResponse.redirect(`${redirectBase}/auth/github/callback?code=${code}`);
  }
  return NextResponse.redirect(`${redirectBase}/?error=deprecated_callback_route`);
}
