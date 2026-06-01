'use client';

import { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { t } from '@/lib/i18n';
import {
  Star,
  GitCompare,
  Eye,
  Sparkles,
  TrendingUp,
  ArrowRight,
  Zap,
  Settings,
  Clock,
  Loader2,
  ExternalLink,
  LogIn,
  User,
} from 'lucide-react';

/* ------------------------------------------------------------------ */
/*  Cookie helper (same pattern as Navbar)                             */
/* ------------------------------------------------------------------ */

function getCookie(name: string): string | null {
  if (typeof document === 'undefined') return null;
  const match = document.cookie.match(new RegExp(`(?:^|; )${name}=([^;]*)`));
  return match ? decodeURIComponent(match[1]) : null;
}

const loginUrl = `https://github.com/login/oauth/authorize?client_id=Ov23liW64jOHQalpcaSj&redirect_uri=${encodeURIComponent('http://localhost:3000/auth/github/callback')}&scope=read:user,user:email`;

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface UserStats {
  starred: number;
  compared: number;
  analyzed: number;
  watched: number;
}

/* ------------------------------------------------------------------ */
/*  Stat card                                                          */
/* ------------------------------------------------------------------ */

function StatCard({
  label,
  value,
  icon: Icon,
  color,
}: {
  label: string;
  value: string | number;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
}) {
  return (
    <div className="card-dark p-5 group cursor-default transition-all duration-200 hover:border-[#475569]">
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-medium text-[#94A3B8] uppercase tracking-wider">
          {label}
        </span>
        <div
          className="w-8 h-8 rounded-lg flex items-center justify-center"
          style={{ backgroundColor: `${color}15`, border: `1px solid ${color}30`, color }}
        >
          <Icon className="w-4 h-4" />
        </div>
      </div>
      <p className="text-2xl font-bold text-[#F8FAFC] font-display">
        {value}
      </p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Quick action card                                                  */
/* ------------------------------------------------------------------ */

function QuickActionCard({
  title,
  description,
  icon: Icon,
  color,
  href,
  onClick,
}: {
  title: string;
  description: string;
  icon: React.ComponentType<{ className?: string }>;
  color: string;
  href?: string;
  onClick?: () => void;
}) {
  const content = (
    <div className="card-dark p-5 group cursor-pointer transition-all duration-200 hover:border-[#475569] hover:translate-y-[-1px]">
      <div className="flex items-start gap-3">
        <div
          className="w-9 h-9 rounded-lg flex items-center justify-center shrink-0 transition-colors duration-200"
          style={{ backgroundColor: `${color}15`, border: `1px solid ${color}30`, color }}
        >
          <Icon className="w-4 h-4" />
        </div>
        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-semibold text-[#F8FAFC] group-hover:text-white transition-colors duration-200">
            {title}
          </h3>
          <p className="mt-1 text-xs text-[#94A3B8]">{description}</p>
        </div>
        <ArrowRight className="w-4 h-4 text-[#334155] group-hover:text-[#94A3B8] shrink-0 mt-0.5 transition-all duration-200 group-hover:translate-x-0.5" />
      </div>
    </div>
  );

  if (href) {
    return <Link href={href}>{content}</Link>;
  }

  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full text-left"
    >
      {content}
    </button>
  );
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function DashboardPage() {
  const [githubUser, setGithubUser] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<UserStats>({
    starred: '--' as unknown as number,
    compared: '--' as unknown as number,
    analyzed: '--' as unknown as number,
    watched: '--' as unknown as number,
  });
  const [statsLoading, setStatsLoading] = useState(false);
  const [recommendLoading, setRecommendLoading] = useState(false);

  /* ---- Auth check ---- */

  useEffect(() => {
    const user = getCookie('github_user');
    setGithubUser(user);
    setLoading(false);
  }, []);

  /* ---- Fetch stats ---- */

  const fetchStats = useCallback(async () => {
    setStatsLoading(true);
    try {
      const res = await fetch('/api/user/stats');
      if (res.ok) {
        const data = await res.json();
        setStats({
          starred: data.starred ?? '--',
          compared: data.compared ?? '--',
          analyzed: data.analyzed ?? '--',
          watched: data.watched ?? '--',
        });
      }
    } catch {
      // Keep placeholder values on error
    } finally {
      setStatsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (githubUser) {
      fetchStats();
    }
  }, [githubUser, fetchStats]);

  /* ---- Get Recommendations ---- */

  const handleGetRecommendations = async () => {
    if (!githubUser) return;
    setRecommendLoading(true);
    try {
      const res = await fetch(`/api/recommend?username=${encodeURIComponent(githubUser)}`);
      if (res.ok) {
        const data = await res.json();
        if (data.recommendations?.length > 0) {
          // Navigate to home with recommendation data via sessionStorage
          sessionStorage.setItem('recommendations', JSON.stringify(data.recommendations));
          window.location.href = '/';
          return;
        }
      }
    } catch {
      // Silently handle
    } finally {
      setRecommendLoading(false);
    }
    // Fallback: just navigate to home
    window.location.href = '/';
  };

  /* ---- GitHub stars link ---- */

  const starsUrl = githubUser
    ? `https://github.com/${encodeURIComponent(githubUser)}?tab=stars`
    : 'https://github.com/stars';

  /* ---- Loading state ---- */

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="skeleton-shimmer w-64 h-8 rounded" />
      </div>
    );
  }

  /* ---- Not logged in ---- */

  if (!githubUser) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4 animate-fade-in-up">
        <div className="w-20 h-20 rounded-full bg-[#1E293B] border border-[#334155] flex items-center justify-center mb-6">
          <User className="w-10 h-10 text-[#3B82F6]" />
        </div>
        <h1 className="text-2xl font-bold text-[#F8FAFC] mb-2">{t('dashboard.signin_prompt')}</h1>
        <p className="text-[#94A3B8] max-w-md mb-8">
          {t('dashboard.signin_prompt')}
        </p>
        <a
          href={loginUrl}
          className="inline-flex items-center gap-2 px-6 py-2.5 text-sm font-semibold rounded-lg bg-[#22C55E] text-[#F8FAFC] hover:bg-[#16A34A] cursor-pointer transition-colors duration-200 focus:ring-2 focus:ring-[#22C55E]/40"
        >
          <LogIn className="w-4 h-4" />
          Sign in with GitHub
        </a>
      </div>
    );
  }

  /* ---- Logged in ---- */

  return (
    <div className="max-w-4xl mx-auto animate-fade-in-up">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-[#F8FAFC] font-display">{t('dashboard.title')}</h1>
        <p className="mt-1 text-sm text-[#94A3B8]">
          {t('dashboard.welcome')}, <span className="font-semibold text-[#F8FAFC] font-display">{githubUser}</span>
        </p>
      </div>

      {/* Stats Grid */}
      <div className="mb-8">
        <h2 className="text-sm font-semibold text-[#94A3B8] uppercase tracking-wider mb-4">
          Your Stats
        </h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            label="Starred Repos"
            value={statsLoading ? '...' : stats.starred}
            icon={Star}
            color="#F59E0B"
          />
          <StatCard
            label="Comparisons"
            value={statsLoading ? '...' : stats.compared}
            icon={GitCompare}
            color="#3B82F6"
          />
          <StatCard
            label="AI Analyses"
            value={statsLoading ? '...' : stats.analyzed}
            icon={Sparkles}
            color="#22C55E"
          />
          <StatCard
            label="Watched"
            value={statsLoading ? '...' : stats.watched}
            icon={Eye}
            color="#EC4899"
          />
        </div>
      </div>

      {/* Quick Actions */}
      <div className="mb-8">
        <h2 className="text-sm font-semibold text-[#94A3B8] uppercase tracking-wider mb-4">
          Quick Actions
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <QuickActionCard
            title="Discover Trending"
            description="Browse trending repositories on GitHub"
            icon={TrendingUp}
            color="#F59E0B"
            href="/"
          />
          <QuickActionCard
            title="Compare Projects"
            description="Side-by-side repository analysis"
            icon={GitCompare}
            color="#3B82F6"
            href="/compare"
          />
          <QuickActionCard
            title="View Stars"
            description="Browse your starred repositories on GitHub"
            icon={Star}
            color="#22C55E"
            href={starsUrl}
          />
          <QuickActionCard
            title="Get Recommendations"
            description="AI-powered recommendations based on your interests"
            icon={recommendLoading ? Loader2 : Zap}
            color="#EC4899"
            onClick={handleGetRecommendations}
          />
        </div>
      </div>

      {/* Recent Activity */}
      <div className="mb-8">
        <h2 className="text-sm font-semibold text-[#94A3B8] uppercase tracking-wider mb-4">
          Recent Activity
        </h2>
        <div className="card-dark p-10 text-center">
          <div className="w-12 h-12 rounded-xl bg-[#0F172A] border border-[#334155] flex items-center justify-center mx-auto mb-4">
            <Clock className="w-6 h-6 text-[#334155]" />
          </div>
          <h3 className="text-sm font-semibold text-[#94A3B8] mb-1">
            Activity tracking coming soon
          </h3>
          <p className="text-xs text-[#64748B] max-w-sm mx-auto">
            Track your comparisons, analyses, and repository interactions in one place.
          </p>
        </div>
      </div>

      {/* Settings */}
      <div>
        <h2 className="text-sm font-semibold text-[#94A3B8] uppercase tracking-wider mb-4">
          Settings
        </h2>
        <div className="card-dark p-6">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-semibold text-[#F8FAFC]">
                Notification Preferences
              </h3>
              <p className="mt-1 text-xs text-[#94A3B8]">
                Manage notification preferences and account settings
              </p>
            </div>
            <span className="px-3 py-1 text-xs font-medium rounded-full bg-[#0F172A] border border-[#334155] text-[#94A3B8]">
              Coming soon
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
