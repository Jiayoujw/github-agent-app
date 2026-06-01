'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';

const NAV_LINKS = [
  { href: '/', label: '热门' },
  { href: '/compare', label: '对比' },
  { href: '/dashboard', label: '控制台' },
];

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => setMobileOpen(false), [pathname]);

  const isActive = (href: string) => href === '/' ? pathname === '/' : pathname.startsWith(href);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) router.push(`/?q=${encodeURIComponent(searchQuery.trim())}`);
  };

  return (
    <nav className="sticky top-0 z-40 border-b" style={{ background: 'rgba(6,9,24,0.92)', backdropFilter: 'blur(20px)', borderColor: 'rgba(0,212,255,0.1)' }}>
      <div className="flex items-center h-14 px-6 gap-4">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2 shrink-0 group">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#00D4FF] to-[#7B61FF] flex items-center justify-center group-hover:shadow-[0_0_16px_rgba(0,212,255,0.4)] transition-shadow">
            <svg className="w-5 h-5 text-white" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
            </svg>
          </div>
          <span className="text-base font-bold tracking-wider hidden sm:inline glow-text">GH Agent</span>
        </Link>

        {/* Search */}
        <form onSubmit={handleSearch} className="hidden md:flex flex-1 max-w-md">
          <div className="relative w-full">
            <svg className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-[#5A6290]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-4.35-4.35M11 19a8 8 0 100-16 8 8 0 000 16z" />
            </svg>
            <input
              type="search" value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
              placeholder="搜索项目..."
              className="w-full pl-10 pr-4 py-1.5 text-sm rounded-lg outline-none transition-all placeholder:text-[#5A6290]"
              style={{ background: 'rgba(0,212,255,0.04)', border: '1px solid rgba(0,212,255,0.1)', color: '#E8ECFF' }}
            />
          </div>
        </form>

        {/* Nav links */}
        <div className="hidden md:flex items-center gap-1 ml-auto">
          {NAV_LINKS.map(link => (
            <Link key={link.href} href={link.href}
              className={`px-3 py-1.5 text-sm font-medium rounded-lg transition-all tracking-wide ${
                isActive(link.href)
                  ? 'text-[#00D4FF]'
                  : 'text-[#8B93C0] hover:text-[#E8ECFF]'
              }`}
              style={isActive(link.href) ? { background: 'rgba(0,212,255,0.08)', border: '1px solid rgba(0,212,255,0.15)' } : {}}
            >
              {link.label}
            </Link>
          ))}
          <Link href="/api/auth/callback?code=login"
            className="ml-2 px-4 py-1.5 text-sm font-semibold rounded-lg transition-all text-[#060918] tracking-wide"
            style={{ background: 'linear-gradient(135deg, #00D4FF, #7B61FF)' }}
          >
            登录
          </Link>
        </div>

        {/* Mobile toggle */}
        <button onClick={() => setMobileOpen(!mobileOpen)} className="md:hidden ml-auto p-2 text-[#8B93C0]">
          {mobileOpen ? (
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
          ) : (
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" /></svg>
          )}
        </button>
      </div>

      {mobileOpen && (
        <div className="md:hidden px-4 py-3 space-y-2" style={{ borderTop: '1px solid rgba(0,212,255,0.08)', background: 'rgba(6,9,24,0.98)' }}>
          {NAV_LINKS.map(link => (
            <Link key={link.href} href={link.href} className={`block px-3 py-2 text-sm rounded-lg ${isActive(link.href) ? 'text-[#00D4FF]' : 'text-[#8B93C0]'}`}>
              {link.label}
            </Link>
          ))}
        </div>
      )}
    </nav>
  );
}
