'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Search, Menu, X } from 'lucide-react';
import { t } from '@/lib/i18n';
import LangToggle from '@/components/LangToggle';

/* ------------------------------------------------------------------ */
/*  Nav link definitions                                               */
/* ------------------------------------------------------------------ */

const NAV_LINKS = [
  { id: 'home', href: '/', label: t('nav.home') },
  { id: 'trending', href: '/', label: t('nav.trending') },
  { id: 'compare', href: '/compare', label: t('nav.compare') },
  { id: 'dashboard', href: '/dashboard', label: t('nav.dashboard') },
];

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

function getCookie(name: string): string | null {
  if (typeof document === 'undefined') return null;
  const match = document.cookie.match(
    new RegExp(`(?:^|; )${name}=([^;]*)`)
  );
  return match ? decodeURIComponent(match[1]) : null;
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);
  const [githubUser, setGithubUser] = useState<string | null>(null);

  // Close mobile menu on route change
  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  // Read login state from cookie on mount
  useEffect(() => {
    setGithubUser(getCookie('github_user'));
  }, []);

  /* ---- Derived state ---- */

  const isActive = (href: string) =>
    href === '/' ? pathname === '/' : pathname.startsWith(href);

  /* ---- Handlers ---- */

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const loginUrl = `https://github.com/login/oauth/authorize?client_id=Ov23liW64jOHQalpcaSj&redirect_uri=${encodeURIComponent('http://localhost:3000/auth/github/callback')}&scope=read:user,user:email`;

  const handleLogout = () => {
    document.cookie =
      'github_user=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
    document.cookie =
      'github_token=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;';
    setGithubUser(null);
    router.refresh();
  };

  /* ---- Render ---- */

  return (
    <nav
      className="sticky top-0 z-40 border-b border-[#334155] backdrop-blur-md"
      style={{ background: 'rgba(15,23,42,0.92)' }}
    >
      <div className="flex items-center h-16 px-8 gap-4">
        {/* ---- Logo ---- */}
        <Link
          href="/"
          className="flex items-center gap-2.5 shrink-0 group cursor-pointer"
        >
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#3B82F6] to-[#22C55E] flex items-center justify-center font-bold text-[#F8FAFC] text-sm transition-shadow duration-200 group-hover:shadow-[0_0_12px_rgba(59,130,246,0.35)]">
            G
          </div>
          <span className="text-base font-bold tracking-tight hidden sm:inline text-[#F8FAFC]">
            GH Agent
          </span>
        </Link>

        {/* ---- Search (desktop) ---- */}
        <form
          onSubmit={handleSearch}
          className="hidden md:flex flex-1 max-w-md"
        >
          <div className="relative w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t('nav.search')}
              className="w-full pl-10 pr-4 py-2 text-sm rounded-lg outline-none bg-[#1E293B] border border-[#334155] text-[#F8FAFC] placeholder-[#94A3B8] focus:border-[#3B82F6] transition-colors duration-200"
            />
          </div>
        </form>

        {/* ---- Nav links (desktop) ---- */}
        <div className="hidden md:flex items-center gap-1 ml-auto">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.id}
              href={link.href}
              className={`px-3 py-1.5 text-sm font-medium rounded-lg cursor-pointer transition-colors duration-200 ${
                isActive(link.href)
                  ? 'bg-[#1E293B] text-[#F8FAFC]'
                  : 'text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-[#1E293B]'
              }`}
            >
              {link.label}
            </Link>
          ))}

          {/* ---- LangToggle ---- */}
          <LangToggle />

          {/* ---- Auth (desktop) ---- */}
          {githubUser ? (
            <div className="flex items-center gap-2 ml-2">
              <span className="text-sm text-[#94A3B8]">{githubUser}</span>
              <button
                onClick={handleLogout}
                className="px-3 py-1.5 text-sm font-medium rounded-lg text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-[#1E293B] transition-colors duration-200 cursor-pointer"
              >
                {t('nav.logout')}
              </button>
            </div>
          ) : (
            <a
              href={loginUrl}
              className="ml-2 px-4 py-1.5 text-sm font-semibold rounded-lg bg-[#22C55E] text-[#F8FAFC] hover:bg-[#16A34A] transition-colors duration-200 cursor-pointer"
            >
              {t('nav.signin')}
            </a>
          )}
        </div>

        {/* ---- Mobile toggle ---- */}
        <button
          onClick={() => setMobileOpen((prev) => !prev)}
          className="md:hidden ml-auto p-2 rounded-lg text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-[#1E293B] transition-colors duration-200 cursor-pointer"
          aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
        >
          {mobileOpen ? (
            <X className="w-5 h-5" />
          ) : (
            <Menu className="w-5 h-5" />
          )}
        </button>
      </div>

      {/* ---- Mobile menu ---- */}
      <div
        className={`md:hidden overflow-hidden transition-all duration-200 ease-in-out ${
          mobileOpen
            ? 'max-h-96 opacity-100'
            : 'max-h-0 opacity-0 pointer-events-none'
        }`}
      >
        <div className="px-4 py-3 space-y-1 bg-[#0F172A] border-t border-[#334155]">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.id}
              href={link.href}
              className={`block px-3 py-2 text-sm rounded-lg cursor-pointer transition-colors duration-200 ${
                isActive(link.href)
                  ? 'bg-[#1E293B] text-[#F8FAFC]'
                  : 'text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-[#1E293B]'
              }`}
            >
              {link.label}
            </Link>
          ))}

          {/* ---- Mobile search ---- */}
          <form onSubmit={handleSearch} className="pt-1">
            <div className="relative w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8]" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t('nav.search')}
                className="w-full pl-10 pr-4 py-2 text-sm rounded-lg outline-none bg-[#1E293B] border border-[#334155] text-[#F8FAFC] placeholder-[#94A3B8] focus:border-[#3B82F6] transition-colors duration-200"
              />
            </div>
          </form>

          {/* ---- Mobile auth ---- */}
          {githubUser ? (
            <button
              onClick={handleLogout}
              className="w-full text-left px-3 py-2 text-sm text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-[#1E293B] rounded-lg cursor-pointer transition-colors duration-200"
            >
              {t('nav.logout')} ({githubUser})
            </button>
          ) : (
            <a
              href={loginUrl}
              className="block px-3 py-2 text-sm font-medium text-center text-[#F8FAFC] bg-[#22C55E] hover:bg-[#16A34A] rounded-lg cursor-pointer transition-colors duration-200"
            >
              {t('nav.signin')}
            </a>
          )}
        </div>
      </div>
    </nav>
  );
}
