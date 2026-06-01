'use client';

import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import {
  Home,
  Search,
  Star,
  GitCompare,
  Settings,
  User,
} from 'lucide-react';

function GithubIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
    </svg>
  );
}

/* ------------------------------------------------------------------ */
/*  Nav item definitions                                               */
/* ------------------------------------------------------------------ */

interface NavItem {
  id: string;
  label: string;
  href: string;
  isExternal?: boolean;
  Icon: React.FC<{ className?: string }>;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'home',     label: 'Home',     href: '/',                      Icon: Home },
  { id: 'search',   label: 'Search',   href: '/?focus=search',         Icon: Search },
  { id: 'stars',    label: 'Stars',    href: '/dashboard?tab=stars',   Icon: Star },
  { id: 'compare',  label: 'Compare',  href: '/compare',               Icon: GitCompare },
  { id: 'settings', label: 'Settings', href: '/dashboard?tab=settings',Icon: Settings },
  {
    id: 'github',
    label: 'GitHub',
    href: 'https://github.com/Jiayoujw',
    isExternal: true,
    Icon: GithubIcon,
  },
];

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function Sidebar() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  function isActive(item: NavItem): boolean {
    if (item.isExternal) return false;

    switch (item.id) {
      case 'home':
        return pathname === '/' && !searchParams.get('focus');
      case 'search':
        return pathname === '/' && searchParams.get('focus') === 'search';
      case 'stars':
        return (
          pathname === '/dashboard' && searchParams.get('tab') === 'stars'
        );
      case 'compare':
        return pathname.startsWith('/compare');
      case 'settings':
        return (
          pathname === '/dashboard' &&
          searchParams.get('tab') === 'settings'
        );
      default:
        return false;
    }
  }

  return (
    <aside
      className="relative flex flex-col items-center h-full"
      style={{
        width: 64,
        background: '#0F172A',
        borderRight: '1px solid #334155',
      }}
    >
      {/* ---- Logo ---- */}
      <div className="shrink-0 pt-5 pb-3">
        <Link
          href="/"
          className="block w-10 h-10 rounded-lg bg-gradient-to-br from-[#3B82F6] to-[#22C55E] flex items-center justify-center font-bold text-[#F8FAFC] text-sm cursor-pointer transition-shadow duration-200 hover:shadow-[0_0_12px_rgba(59,130,246,0.35)]"
          title="GH Agent"
        >
          G
        </Link>
      </div>

      {/* ---- Navigation ---- */}
      <nav className="flex-1 flex flex-col items-center justify-center gap-2">
        {NAV_ITEMS.map((item) => {
          const active = isActive(item);

          const Inner = (
            <span
              className={`
                group relative flex items-center justify-center
                w-10 h-10 rounded-lg cursor-pointer
                transition-all duration-200 ease-in-out
                ${
                  active
                    ? 'bg-[#3B82F6] text-[#F8FAFC]'
                    : 'text-[#94A3B8] hover:text-[#F8FAFC] hover:bg-[#1E293B]'
                }
              `}
            >
              <item.Icon className="w-5 h-5" />

              {/* ---- Tooltip ---- */}
              <span
                className="
                  pointer-events-none absolute left-full ml-3 px-2.5 py-1.5
                  text-xs font-medium text-[#F8FAFC] whitespace-nowrap rounded-xl
                  bg-[#1E293B] border border-[#334155]
                  opacity-0 group-hover:opacity-100
                  transition-opacity duration-200 ease-in-out
                  z-50
                "
              >
                {item.label}
                {/* Tooltip arrow (fill) */}
                <span className="absolute right-full top-1/2 -translate-y-1/2 border-[5px] border-transparent border-r-[#1E293B]" />
                {/* Tooltip arrow (border) */}
                <span className="absolute right-full top-1/2 -translate-y-1/2 -mr-px border-[4px] border-transparent border-r-[#334155]" />
              </span>
            </span>
          );

          if (item.isExternal) {
            return (
              <a
                key={item.id}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center"
                title={item.label}
              >
                {Inner}
              </a>
            );
          }

          return (
            <Link
              key={item.id}
              href={item.href}
              className="flex items-center justify-center"
              title={item.label}
            >
              {Inner}
            </Link>
          );
        })}
      </nav>

      {/* ---- User avatar ---- */}
      <div className="shrink-0 pb-5 pt-3">
        <div
          className="w-10 h-10 rounded-full bg-[#1E293B] border-2 border-[#334155] flex items-center justify-center cursor-pointer transition-colors duration-200 hover:border-[#3B82F6]"
          title="User"
        >
          <User className="w-4 h-4 text-[#94A3B8]" />
        </div>
      </div>
    </aside>
  );
}
