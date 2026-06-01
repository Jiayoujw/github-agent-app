export interface Repo {
  id: number;
  full_name: string;           // "owner/repo"
  owner: string;
  name: string;
  description: string | null;
  html_url: string;
  stargazers_count: number;
  forks_count: number;
  open_issues_count: number;
  language: string | null;
  topics: string[];
  license: { spdx_id: string } | null;
  updated_at: string;
  created_at: string;
  pushed_at: string;
  archived: boolean;
  // AI 生成字段（非 GitHub API 原始字段）
  ai_summary?: string;
  ai_tags?: string[];
  safety_score?: number;       // 0-100
  why_trending?: string;
  is_new?: boolean;            // < 3个月
}

export interface AISummary {
  one_liner: string;           // 一句话总结
  core_features: string[];     // 核心功能列表
  tech_stack: string[];        // 技术栈
  suitable_for: string[];      // 适用场景
  not_suitable_for: string[];  // 不适用场景
  maturity_score: number;      // 0-100
  quick_start: string;         // 快速上手步骤
  caveats: string[];           // 注意事项
}

export interface SafetyReport {
  overall: 'safe' | 'warning' | 'danger';
  score: number;               // 0-100
  checks: {
    license: { pass: boolean; detail: string };
    active: { pass: boolean; detail: string };       // 是否活跃维护
    archived: { pass: boolean; detail: string };
    security: { pass: boolean; detail: string };     // 安全漏洞
    community: { pass: boolean; detail: string };    // 社区健康度
  };
  warnings: string[];
  recommendation: string;
}

export interface CompareResult {
  dimensions: {
    name: string;
    weight: number;
    scores: Record<string, number>;  // repo_name -> score
  }[];
  winner: string;
  summary: string;
  scenario_recommendations: {
    scenario: string;
    pick: string;
    reason: string;
  }[];
}

export interface UserProfile {
  github_uid: number;
  login: string;
  avatar_url: string;
  interests: string[];         // AI 推断的兴趣标签
  top_languages: string[];
  starred_count: number;
}

export interface TrendingFilters {
  language?: string;
  since?: 'daily' | 'weekly' | 'monthly';
  topic?: string;
  limit?: number;
}
