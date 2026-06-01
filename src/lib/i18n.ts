export type Lang = 'zh' | 'en';

type TranslationMap = Record<Lang, Record<string, string>>;

const dict: TranslationMap = {
  zh: {
    'nav.trending': '热门', 'nav.compare': '对比', 'nav.dashboard': '控制台',
    'nav.home': '首页',
    'nav.signin': '登录', 'nav.logout': '退出', 'nav.search': '搜索项目...',
    'home.title': 'GitHub 雷达', 'home.subtitle': 'AI 驱动的技术雷达，发现值得关注的开源项目',
    'home.today': '今日', 'home.week': '本周', 'home.month': '本月',
    'home.error': 'GitHub API 请求超限，请稍后重试',
    'compare.title': '项目对比', 'compare.subtitle': '并排对比 GitHub 仓库',
    'dashboard.title': '控制台', 'dashboard.welcome': '欢迎',
    'dashboard.signin_prompt': '登录后即可管理收藏项目',
    'dashboard.signin_btn': 'GitHub 登录',
    'agent.welcome': '欢迎使用 GH Agent', 'agent.help': '可用指令',
    'agent.placeholder': '输入指令...',
    'table.empty': '没有找到匹配项目', 'table.empty_hint': '调整筛选条件试试',
    'table.copy_done': '已复制 clone 命令',
  },
  en: {
    'nav.trending': 'Trending', 'nav.compare': 'Compare', 'nav.dashboard': 'Dashboard',
    'nav.home': 'Home',
    'nav.signin': 'Sign in', 'nav.logout': 'Logout', 'nav.search': 'Search repos...',
    'home.title': 'GitHub Radar', 'home.subtitle': 'AI-powered tech radar.',
    'home.today': 'Today', 'home.week': 'This Week', 'home.month': 'This Month',
    'home.error': 'GitHub API rate limit exceeded.',
    'compare.title': 'Compare Projects', 'compare.subtitle': 'Compare GitHub repositories side by side',
    'dashboard.title': 'Dashboard', 'dashboard.welcome': 'Welcome',
    'dashboard.signin_prompt': 'Sign in to manage your starred repositories',
    'dashboard.signin_btn': 'Sign in with GitHub',
    'agent.welcome': 'Welcome to GH Agent', 'agent.help': 'Available Commands',
    'agent.placeholder': 'Type a command...',
    'table.empty': 'No matching projects', 'table.empty_hint': 'Try adjusting filters',
    'table.copy_done': 'Clone command copied',
  },
};

// Client-side: detect lang from URL > cookie > default
export function getLang(): Lang {
  // URL param (fastest, survives reload)
  try {
    const params = new URLSearchParams(window.location.search);
    const u = params.get('lang');
    if (u === 'en' || u === 'zh') return u;
  } catch {}
  // Cookie
  try {
    const m = document.cookie.match(/(?:^|; )gh-lang=([^;]*)/);
    if (m && (m[1] === 'en' || m[1] === 'zh')) return m[1];
  } catch {}
  return 'zh';
}

// Translate (client-safe; server pages should use tStatic with explicit lang)
export function t(key: string): string {
  return dict[getLang()]?.[key] || dict.zh[key] || key;
}

// Server-safe: pass lang explicitly
export function ts(key: string, lang: Lang): string {
  return dict[lang]?.[key] || dict.zh[key] || key;
}

// Switch language (client only)
export function switchLang(current: Lang) {
  const next = current === 'zh' ? 'en' : 'zh';
  document.cookie = `gh-lang=${next}; path=/; max-age=${60 * 60 * 24 * 365}; SameSite=Lax`;
  const url = new URL(window.location.href);
  url.searchParams.set('lang', next);
  window.location.href = url.toString();
}
