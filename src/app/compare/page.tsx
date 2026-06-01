'use client';

import { useState } from 'react';
import {
  GitCompare,
  Plus,
  X,
  Trash2,
  Trophy,
  Star,
  GitFork,
  ExternalLink,
  Loader2,
  Info,
  AlertCircle,
  RefreshCw,
  ArrowRight,
} from 'lucide-react';

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface RepoResult {
  id: number;
  full_name: string;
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
  summary?: {
    one_liner: string;
    maturity_score: number;
    tech_stack: string[];
    core_features: string[];
    suitable_for: string[];
    not_suitable_for: string[];
    caveats: string[];
    quick_start: string;
  };
}

interface ScenarioRecommendation {
  scenario: string;
  pick: string;
  reason: string;
}

/* ------------------------------------------------------------------ */
/*  Helpers                                                            */
/* ------------------------------------------------------------------ */

function parseOwnerRepo(raw: string): { owner: string; repo: string } | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const parts = trimmed.split('/');
  if (parts.length < 2) return null;
  const owner = parts[0].trim();
  const repo = parts.slice(1).join('/').trim();
  if (!owner || !repo) return null;
  return { owner, repo };
}

function formatDate(iso: string): string {
  const d = new Date(iso);
  const now = new Date();
  const diffMs = now.getTime() - d.getTime();
  const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  if (diffDays < 1) return 'Today';
  if (diffDays < 2) return 'Yesterday';
  if (diffDays < 30) return `${diffDays} days ago`;
  if (diffDays < 365) return `${Math.floor(diffDays / 30)} months ago`;
  return `${Math.floor(diffDays / 365)} years ago`;
}

function formatNumber(n: number): string {
  if (n >= 1000) return `${(n / 1000).toFixed(1)}k`;
  return String(n);
}

function determineWinner(repos: RepoResult[]): { index: number; score: number } {
  if (repos.length === 0) return { index: -1, score: 0 };
  if (repos.length === 1) return { index: 0, score: 100 };

  const maxStars = Math.max(...repos.map((r) => r.stargazers_count), 1);
  const maxForks = Math.max(...repos.map((r) => r.forks_count), 1);

  const scores = repos.map((r) => {
    const starScore = (r.stargazers_count / maxStars) * 40;
    const forkScore = (r.forks_count / maxForks) * 20;
    const maturityScore = ((r.summary?.maturity_score ?? 50) / 100) * 30;
    const inverseIssues = r.open_issues_count > 0 ? (1 / (r.open_issues_count + 1)) * 10 : 10;
    return starScore + forkScore + maturityScore + inverseIssues;
  });

  let bestIndex = 0;
  let bestScore = scores[0];
  for (let i = 1; i < scores.length; i++) {
    if (scores[i] > bestScore) {
      bestScore = scores[i];
      bestIndex = i;
    }
  }

  return { index: bestIndex, score: Math.round(bestScore * 10) / 10 };
}

function generateScenarios(repos: RepoResult[]): ScenarioRecommendation[] {
  const scenarios: ScenarioRecommendation[] = [];
  const dimensions = ['Beginner-friendly Project', 'Production-grade Stability', 'Active Community & Ecosystem', 'Performance & Efficiency', 'Rich Documentation & Onboarding'];

  for (const dim of dimensions) {
    let bestRepo = repos[0];
    let bestRationale = 'Balanced across all metrics';

    if (dim === 'Beginner-friendly Project') {
      bestRepo = repos.reduce((a, b) => {
        const aScore = (a.summary?.maturity_score ?? 50) + (a.stargazers_count > 1000 ? 20 : 10);
        const bScore = (b.summary?.maturity_score ?? 50) + (b.stargazers_count > 1000 ? 20 : 10);
        return bScore > aScore ? b : a;
      });
      bestRationale = `Clearer documentation and higher maturity score (${bestRepo.summary?.maturity_score ?? 'N/A'})`;
    } else if (dim === 'Production-grade Stability') {
      bestRepo = repos.reduce((a, b) => (b.forks_count > a.forks_count ? b : a));
      bestRationale = `Most forked (${formatNumber(bestRepo.forks_count)}), indicating broad production adoption`;
    } else if (dim === 'Active Community & Ecosystem') {
      bestRepo = repos.reduce((a, b) => (b.stargazers_count > a.stargazers_count ? b : a));
      bestRationale = `Highest star count (${formatNumber(bestRepo.stargazers_count)}), reflecting strong community trust`;
    } else if (dim === 'Performance & Efficiency') {
      bestRepo = repos.reduce((a, b) => (b.summary?.maturity_score ?? 50) > (a.summary?.maturity_score ?? 50) ? b : a);
      bestRationale = `Highest maturity score (${bestRepo.summary?.maturity_score ?? 'N/A'})`;
    } else {
      bestRepo = repos.reduce((a, b) => {
        const aScore = (a.summary?.maturity_score ?? 50) + (a.stargazers_count / 1000);
        const bScore = (b.summary?.maturity_score ?? 50) + (b.stargazers_count / 1000);
        return bScore > aScore ? b : a;
      });
      bestRationale = 'Best combined maturity and community rating';
    }

    scenarios.push({ scenario: dim, pick: bestRepo.name, reason: bestRationale });
  }

  return scenarios;
}

/* ------------------------------------------------------------------ */
/*  Component                                                          */
/* ------------------------------------------------------------------ */

export default function ComparePage() {
  const [repos, setRepos] = useState<string[]>(['', '', '']);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<RepoResult[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  /* ---- Handlers ---- */

  const handleRepoChange = (index: number, value: string) => {
    const updated = [...repos];
    updated[index] = value;
    setRepos(updated);
  };

  const handleAddInput = () => {
    if (repos.length < 5) {
      setRepos([...repos, '']);
    }
  };

  const handleRemoveInput = (index: number) => {
    if (repos.length <= 2) return;
    setRepos(repos.filter((_, i) => i !== index));
  };

  const handleClear = () => {
    setRepos(['', '', '']);
    setResults(null);
    setError(null);
  };

  const handleCompare = async () => {
    const validRepos = repos.filter((r) => r.trim() !== '');
    if (validRepos.length < 2) return;

    setLoading(true);
    setError(null);
    setResults(null);

    try {
      const fetchPromises = validRepos.map(async (repoName) => {
        const parsed = parseOwnerRepo(repoName);
        if (!parsed) {
          throw new Error(`Invalid format: "${repoName}". Use owner/repo format.`);
        }

        const res = await fetch('/api/analyze', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ owner: parsed.owner, repo: parsed.repo }),
        });

        if (!res.ok) {
          const errData = await res.json().catch(() => ({ error: 'Request failed' }));
          throw new Error(errData.error || `Failed to analyze ${repoName}`);
        }

        const data = await res.json();
        return { ...data.repo, summary: data.summary } as RepoResult;
      });

      const fetchedResults = await Promise.all(fetchPromises);
      setResults(fetchedResults);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An unexpected error occurred during comparison.');
    } finally {
      setLoading(false);
    }
  };

  const handleRetry = () => {
    handleCompare();
  };

  /* ---- Derived state ---- */

  const validRepoCount = repos.filter((r) => r.trim() !== '').length;
  const canCompare = validRepoCount >= 2 && !loading;
  const hasResults = results !== null && results.length >= 2;
  const winner = hasResults ? determineWinner(results) : null;
  const scenarios = hasResults ? generateScenarios(results) : [];

  /* ---- Render ---- */

  return (
    <div className="max-w-4xl mx-auto animate-fade-in-up">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-[#F8FAFC] font-display">
          Compare Projects
        </h1>
        <p className="mt-1 text-sm text-[#94A3B8]">
          Compare GitHub repositories side by side across stars, forks, maturity, and AI-driven insights.
        </p>
      </div>

      {/* Input Section */}
      <div className="card-dark p-6 mb-6">
        <div className="space-y-4">
          {repos.map((repo, index) => {
            const parsed = repo.trim() ? parseOwnerRepo(repo) : null;
            const isValid = repo.trim() === '' || parsed !== null;

            return (
              <div key={index} className="flex items-start gap-3">
                <div className="flex-1">
                  <label
                    htmlFor={`repo-${index}`}
                    className="block text-sm font-medium text-[#94A3B8] mb-1.5"
                  >
                    Repository {index + 1}
                    {index < 2 ? (
                      <span className="text-[#EF4444] ml-0.5">*</span>
                    ) : (
                      <span className="text-[#94A3B8] font-normal ml-1">(optional)</span>
                    )}
                  </label>
                  <div className="relative">
                    <GitFork className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#94A3B8] pointer-events-none" />
                    <input
                      id={`repo-${index}`}
                      type="text"
                      value={repo}
                      onChange={(e) => handleRepoChange(index, e.target.value)}
                      placeholder="owner/repo"
                      className={`w-full pl-10 pr-10 py-2.5 text-sm rounded-lg outline-none bg-[#0F172A] border transition-all duration-200 text-[#F8FAFC] placeholder-[#94A3B8] focus:ring-2 ${
                        repo.trim() && !isValid
                          ? 'border-[#EF4444] focus:border-[#EF4444] focus:ring-[#EF4444]/20'
                          : 'border-[#334155] focus:border-[#3B82F6] focus:ring-[#3B82F6]/20'
                      }`}
                    />
                    {repo.trim() && (
                      <button
                        type="button"
                        onClick={() => handleRepoChange(index, '')}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-[#94A3B8] hover:text-[#F8FAFC] cursor-pointer transition-colors duration-200"
                        aria-label="Clear input"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                  {repo.trim() && !isValid && (
                    <p className="mt-1 text-xs text-[#EF4444]">
                      Use the format owner/repo (e.g. facebook/react)
                    </p>
                  )}
                </div>

                {index >= 2 && (
                  <button
                    type="button"
                    onClick={() => handleRemoveInput(index)}
                    className="mt-7 p-2.5 rounded-lg text-[#94A3B8] hover:text-[#EF4444] hover:bg-[#0F172A] cursor-pointer transition-all duration-200"
                    aria-label="Remove repository"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            );
          })}

          {/* Add another repository */}
          {repos.length < 5 && (
            <button
              type="button"
              onClick={handleAddInput}
              className="flex items-center gap-2 text-sm text-[#3B82F6] hover:text-[#60A5FA] cursor-pointer transition-colors duration-200"
            >
              <Plus className="w-4 h-4" />
              Add another repository
            </button>
          )}
        </div>

        {/* Validation hint */}
        <div className="flex items-start gap-2 mt-4 text-xs text-[#94A3B8]">
          <Info className="w-4 h-4 mt-0.5 shrink-0" />
          <span>
            Enter at least two repositories in owner/repo format. Analysis works on public repositories.
          </span>
        </div>

        {/* Action buttons */}
        <div className="flex items-center gap-3 mt-5 pt-4 border-t border-[#334155]">
          <button
            type="button"
            onClick={handleCompare}
            disabled={!canCompare}
            className="flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-lg bg-[#3B82F6] text-[#F8FAFC] hover:bg-[#2563EB] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-all duration-200 focus:ring-2 focus:ring-[#3B82F6]/40"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Comparing...
              </>
            ) : (
              <>
                <GitCompare className="w-4 h-4" />
                Compare
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleClear}
            disabled={loading}
            className="px-5 py-2.5 text-sm font-medium rounded-lg border border-[#334155] text-[#94A3B8] hover:text-[#F8FAFC] hover:border-[#475569] bg-transparent disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer transition-all duration-200"
          >
            Clear
          </button>
        </div>
      </div>

      {/* Error state */}
      {error && (
        <div className="card-dark p-6 mb-6 border-[#EF4444]/40">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-[#EF4444] mt-0.5 shrink-0" />
            <div className="flex-1">
              <p className="text-sm font-semibold text-[#EF4444]">Comparison failed</p>
              <p className="mt-1 text-sm text-[#94A3B8]">{error}</p>
              <button
                type="button"
                onClick={handleRetry}
                className="flex items-center gap-2 mt-3 px-4 py-1.5 text-sm font-medium rounded-lg bg-[#EF4444]/10 text-[#EF4444] hover:bg-[#EF4444]/20 cursor-pointer transition-colors duration-200"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Retry
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Empty state */}
      {!loading && !error && !hasResults && (
        <div className="card-dark p-12 text-center">
          <div className="w-16 h-16 rounded-2xl bg-[#0F172A] border border-[#334155] flex items-center justify-center mx-auto mb-5">
            <GitCompare className="w-8 h-8 text-[#334155]" />
          </div>
          <h3 className="text-base font-semibold text-[#94A3B8] mb-2">
            Enter repositories to compare
          </h3>
          <p className="text-sm text-[#64748B] max-w-md mx-auto">
            Add two or more GitHub repositories above and click <span className="text-[#F8FAFC]">Compare</span> to see a side-by-side analysis with AI-driven insights.
          </p>
        </div>
      )}

      {/* Results */}
      {hasResults && (
        <div className="space-y-6 animate-fade-in-up">
          {/* Overview Row */}
          <div className={`grid gap-4 ${results!.length === 2 ? 'grid-cols-2' : results!.length === 3 ? 'grid-cols-3' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'}`}>
            {results!.map((repo) => (
              <div key={repo.id} className="card-dark p-5">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-sm font-semibold text-[#F8FAFC] font-display truncate">
                    {repo.full_name}
                  </h3>
                  <a
                    href={repo.html_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[#94A3B8] hover:text-[#3B82F6] cursor-pointer transition-colors duration-200"
                    aria-label={`Open ${repo.full_name} on GitHub`}
                  >
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </div>

                <div className="flex items-center gap-3 text-xs text-[#94A3B8] mb-3">
                  <span className="flex items-center gap-1">
                    <Star className="w-3.5 h-3.5 text-[#F59E0B]" />
                    {formatNumber(repo.stargazers_count)}
                  </span>
                  <span className="flex items-center gap-1">
                    <GitFork className="w-3.5 h-3.5" />
                    {formatNumber(repo.forks_count)}
                  </span>
                </div>

                <div className="flex flex-wrap gap-2 text-xs">
                  {repo.language && (
                    <span className="px-2 py-0.5 rounded-md bg-[#0F172A] text-[#3B82F6] border border-[#334155]">
                      {repo.language}
                    </span>
                  )}
                  {repo.license && (
                    <span className="px-2 py-0.5 rounded-md bg-[#0F172A] text-[#22C55E] border border-[#334155]">
                      {repo.license.spdx_id}
                    </span>
                  )}
                  <span className="px-2 py-0.5 rounded-md bg-[#0F172A] text-[#94A3B8] border border-[#334155]">
                    Updated {formatDate(repo.updated_at)}
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* AI Summary Row */}
          <div className={`grid gap-4 ${results!.length === 2 ? 'grid-cols-2' : results!.length === 3 ? 'grid-cols-3' : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'}`}>
            {results!.map((repo) => (
              <div key={repo.id} className="card-dark p-5">
                <h4 className="text-xs font-semibold text-[#94A3B8] uppercase tracking-wider mb-2">
                  AI Summary
                </h4>
                <p className="text-sm text-[#F8FAFC] leading-relaxed">
                  {repo.summary?.one_liner ?? 'No summary available.'}
                </p>
              </div>
            ))}
          </div>

          {/* Scores Table */}
          <div className="card-dark overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-[#334155]">
                    <th className="text-left py-3 px-5 text-xs font-semibold text-[#94A3B8] uppercase tracking-wider">
                      Dimension
                    </th>
                    {results!.map((repo) => (
                      <th
                        key={repo.id}
                        className="text-center py-3 px-5 text-xs font-semibold text-[#F8FAFC] uppercase tracking-wider font-display"
                      >
                        {repo.name}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b border-[#334155]">
                    <td className="py-3 px-5 text-[#94A3B8]">Stars</td>
                    {results!.map((repo) => (
                      <td key={repo.id} className="py-3 px-5 text-center text-[#F8FAFC]">
                        {formatNumber(repo.stargazers_count)}
                      </td>
                    ))}
                  </tr>
                  <tr className="border-b border-[#334155]">
                    <td className="py-3 px-5 text-[#94A3B8]">Forks</td>
                    {results!.map((repo) => (
                      <td key={repo.id} className="py-3 px-5 text-center text-[#F8FAFC]">
                        {formatNumber(repo.forks_count)}
                      </td>
                    ))}
                  </tr>
                  <tr className="border-b border-[#334155]">
                    <td className="py-3 px-5 text-[#94A3B8]">Open Issues</td>
                    {results!.map((repo) => (
                      <td key={repo.id} className="py-3 px-5 text-center text-[#F8FAFC]">
                        {formatNumber(repo.open_issues_count)}
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="py-3 px-5 text-[#94A3B8]">Maturity</td>
                    {results!.map((repo) => {
                      const score = repo.summary?.maturity_score ?? 50;
                      const color =
                        score >= 70
                          ? 'text-[#22C55E]'
                          : score >= 40
                            ? 'text-[#F59E0B]'
                            : 'text-[#EF4444]';
                      return (
                        <td key={repo.id} className="py-3 px-5 text-center">
                          <span className={`font-semibold font-display ${color}`}>
                            {score}/100
                          </span>
                        </td>
                      );
                    })}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Winner Banner */}
          {winner && winner.index >= 0 && (
            <div className="card-dark p-6 border-[#F59E0B]/30 bg-gradient-to-r from-[#F59E0B]/5 to-transparent">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-[#F59E0B]/10 border border-[#F59E0B]/30 flex items-center justify-center shrink-0">
                  <Trophy className="w-5 h-5 text-[#F59E0B]" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-[#F59E0B] uppercase tracking-wider mb-1">
                    Overall Winner
                  </h3>
                  <p className="text-lg font-bold text-[#F8FAFC] font-display">
                    {results![winner.index].full_name}
                  </p>
                  <p className="mt-1 text-sm text-[#94A3B8]">
                    Composite score of {winner.score} across stars, forks, maturity, and issue health.
                    {results![winner.index].summary?.one_liner && (
                      <> {results![winner.index].summary!.one_liner}</>
                    )}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Scenario Recommendations */}
          <div className="card-dark p-6">
            <h3 className="text-sm font-semibold text-[#F8FAFC] mb-4 flex items-center gap-2">
              <ArrowRight className="w-4 h-4 text-[#3B82F6]" />
              Scenario Recommendations
            </h3>
            <div className="space-y-3">
              {scenarios.map((s, i) => (
                <div
                  key={i}
                  className="flex items-start gap-3 p-3 rounded-lg bg-[#0F172A] border border-[#334155]"
                >
                  <div className="w-6 h-6 rounded-md bg-[#3B82F6]/10 border border-[#3B82F6]/20 flex items-center justify-center shrink-0 mt-0.5">
                    <span className="text-xs font-bold font-display text-[#3B82F6]">
                      {i + 1}
                    </span>
                  </div>
                  <div>
                    <p className="text-sm text-[#F8FAFC]">
                      For <span className="font-semibold">{s.scenario}</span>, pick{' '}
                      <span className="font-semibold text-[#3B82F6] font-display">{s.pick}</span>
                    </p>
                    <p className="mt-0.5 text-xs text-[#94A3B8]">{s.reason}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
