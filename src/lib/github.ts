import { Repo, TrendingFilters } from '@/types';

const GITHUB_API = 'https://api.github.com';
const TOKEN = process.env.GITHUB_TOKEN || '';

const headers = {
  Authorization: `Bearer ${TOKEN}`,
  Accept: 'application/vnd.github.v3+json',
};

// 搜索 Trending 项目（基于 GitHub Search API）
export async function fetchTrendingRepos(filters: TrendingFilters = {}): Promise<Repo[]> {
  const { language, topic, since = 'weekly', limit = 15 } = filters;

  // 根据 since 参数计算日期范围
  const date = new Date();
  const daysMap: Record<string, number> = { daily: 1, weekly: 7, monthly: 30 };
  const days = daysMap[since] ?? 7;
  date.setDate(date.getDate() - days);
  const dateStr = date.toISOString().split('T')[0]; // "2026-05-25"

  let query = `created:>${dateStr}`;
  if (language) query += `+language:${language}`;
  if (topic) query += `+topic:${topic}`;

  const url = `${GITHUB_API}/search/repositories?q=${query}&sort=stars&order=desc&per_page=${limit}`;

  const res = await fetch(url, { headers, next: { revalidate: 3600 } });
  if (!res.ok) throw new Error(`GitHub API error: ${res.status}`);

  const data = await res.json();
  return data.items.map(mapGitHubRepo);
}

// 搜索特定方向的项目
export async function searchRepos(keyword: string, limit = 10): Promise<Repo[]> {
  const url = `${GITHUB_API}/search/repositories?q=${encodeURIComponent(keyword)}&sort=stars&order=desc&per_page=${limit}`;
  const res = await fetch(url, { headers, next: { revalidate: 3600 } });
  if (!res.ok) throw new Error(`GitHub API error: ${res.status}`);
  const data = await res.json();
  return data.items.map(mapGitHubRepo);
}

// 获取单个项目详情
export async function getRepo(owner: string, repo: string): Promise<Repo> {
  const url = `${GITHUB_API}/repos/${owner}/${repo}`;
  const res = await fetch(url, { headers, next: { revalidate: 1800 } });
  if (!res.ok) throw new Error(`GitHub API error: ${res.status}`);
  const data = await res.json();
  return mapGitHubRepo(data);
}

// 获取用户 Star 列表
export async function getUserStars(username: string, page = 1): Promise<Repo[]> {
  const url = `${GITHUB_API}/users/${username}/starred?per_page=100&page=${page}`;
  const res = await fetch(url, { headers, next: { revalidate: 600 } });
  if (!res.ok) return [];
  const data = await res.json();
  return data.map(mapGitHubRepo);
}

// 获取项目的 README
export async function getReadme(owner: string, repo: string): Promise<string> {
  const url = `${GITHUB_API}/repos/${owner}/${repo}/readme`;
  const res = await fetch(url, {
    headers: { ...headers, Accept: 'application/vnd.github.raw' },
    next: { revalidate: 3600 }
  });
  if (!res.ok) return '';
  return res.text();
}

// 获取项目社区健康度
export async function getCommunityProfile(owner: string, repo: string) {
  const url = `${GITHUB_API}/repos/${owner}/${repo}/community/profile`;
  const res = await fetch(url, { headers });
  if (!res.ok) return null;
  return res.json();
}

// 检查 Dependabot 告警（需要 repo 权限）
export async function getSecurityAlerts(owner: string, repo: string) {
  const url = `${GITHUB_API}/repos/${owner}/${repo}/dependabot/alerts`;
  const res = await fetch(url, { headers });
  if (!res.ok) return [];
  return res.json();
}

// 映射 GitHub API 响应到 Repo 类型
function mapGitHubRepo(item: any): Repo {
  const threeMonthsAgo = new Date();
  threeMonthsAgo.setMonth(threeMonthsAgo.getMonth() - 3);

  return {
    id: item.id,
    full_name: item.full_name,
    owner: item.owner?.login || '',
    name: item.name,
    description: item.description,
    html_url: item.html_url,
    stargazers_count: item.stargazers_count,
    forks_count: item.forks_count,
    open_issues_count: item.open_issues_count,
    language: item.language,
    topics: item.topics || [],
    license: item.license,
    updated_at: item.updated_at,
    created_at: item.created_at,
    pushed_at: item.pushed_at,
    archived: item.archived || false,
    is_new: new Date(item.created_at) > threeMonthsAgo,
  };
}
