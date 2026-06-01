import { AISummary, SafetyReport, CompareResult, Repo } from '@/types';

const DEEPSEEK_API = process.env.DEEPSEEK_BASE_URL || 'https://api.deepseek.com';
const API_KEY = process.env.DEEPSEEK_API_KEY || '';

// 通用 DeepSeek 调用
async function callDeepSeek(systemPrompt: string, userMessage: string, jsonMode = true): Promise<string> {
  const res = await fetch(`${DEEPSEEK_API}/v1/chat/completions`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${API_KEY}`,
    },
    body: JSON.stringify({
      model: 'deepseek-chat',
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userMessage },
      ],
      temperature: 0.3,
      max_tokens: jsonMode ? 2000 : 1000,
      response_format: jsonMode ? { type: 'json_object' } : undefined,
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`DeepSeek API error: ${res.status} ${err}`);
  }

  const data = await res.json();
  return data.choices[0].message.content;
}

// AI 生成项目摘要
export async function generateAISummary(repo: Repo, readme: string): Promise<AISummary> {
  const system = `You are a senior developer analyzing GitHub projects. Output JSON only.`;
  const user = `Analyze this GitHub project and return a JSON object with these fields:
- one_liner: (string) one sentence describing what it does and who it's for
- core_features: (string[]) 3-5 key features
- tech_stack: (string[]) main technologies used
- suitable_for: (string[]) scenarios where this project shines
- not_suitable_for: (string[]) scenarios where this is NOT a good fit
- maturity_score: (number 0-100) production readiness
- quick_start: (string) 2-3 step installation guide
- caveats: (string[]) potential issues to watch for

Project: ${repo.full_name}
Description: ${repo.description || 'N/A'}
Language: ${repo.language || 'N/A'}
Stars: ${repo.stargazers_count}
Topics: ${repo.topics?.join(', ') || 'N/A'}
README excerpt: ${readme.slice(0, 3000)}`;

  const result = await callDeepSeek(system, user);
  return JSON.parse(result) as AISummary;
}

// AI 生成为什么 Trending 的理由
export async function generateTrendingReason(repo: Repo): Promise<string> {
  const system = `You are a tech trend analyst. Return a single sentence in Chinese explaining why this project is trending. Be specific, not generic.`;
  const user = `Why is ${repo.full_name} trending on GitHub right now?
Description: ${repo.description}
Stars: ${repo.stargazers_count}
Topics: ${repo.topics?.join(', ') || 'N/A'}
Language: ${repo.language || 'N/A'}`;

  return callDeepSeek(system, user, false);
}

// AI 安全评估
export async function generateSafetyReport(
  repo: Repo,
  communityProfile: any,
  securityAlerts: any[]
): Promise<SafetyReport> {
  const system = `You are a security auditor. Output JSON only.`;
  const user = `Assess this project's safety. Return JSON:
{
  "overall": "safe" | "warning" | "danger",
  "score": 0-100,
  "checks": {
    "license": { "pass": bool, "detail": "..." },
    "active": { "pass": bool, "detail": "..." },
    "archived": { "pass": bool, "detail": "..." },
    "security": { "pass": bool, "detail": "..." },
    "community": { "pass": bool, "detail": "..." }
  },
  "warnings": ["..."],
  "recommendation": "..."
}

Project: ${repo.full_name}
License: ${repo.license?.spdx_id || 'None'}
Archived: ${repo.archived}
Last push: ${repo.pushed_at}
Open issues: ${repo.open_issues_count}
Community: ${JSON.stringify(communityProfile)}
Security alerts: ${JSON.stringify(securityAlerts?.slice(0, 5))}`;

  const result = await callDeepSeek(system, user);
  return JSON.parse(result) as SafetyReport;
}

// AI 对比分析
export async function generateComparison(repos: Repo[]): Promise<CompareResult> {
  const system = `You are a tech selection advisor. Output JSON only.`;
  const user = `Compare these ${repos.length} projects and return JSON:
{
  "dimensions": [
    { "name": "功能完整度", "weight": 25, "scores": { "repoA": 8, "repoB": 7 } },
    ...
  ],
  "winner": "project_name",
  "summary": "one paragraph conclusion",
  "scenario_recommendations": [
    { "scenario": "...", "pick": "...", "reason": "..." }
  ]
}

Projects:
${repos.map(r => `- ${r.full_name}: ${r.description} (⭐${r.stargazers_count}, ${r.language})`).join('\n')}`;

  const result = await callDeepSeek(system, user);
  return JSON.parse(result) as CompareResult;
}
