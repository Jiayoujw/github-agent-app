import Link from "next/link";
import type { Repo } from "@/types";

interface ProjectCardProps {
  repo: Repo;
}

/**
 * Format a number to a human-readable string, e.g. 12345 -> "12.3k"
 */
function formatStars(count: number): string {
  if (count >= 1000) {
    const k = count / 1000;
    if (k >= 10) return `${Math.round(k)}k`;
    return `${k.toFixed(1)}k`;
  }
  return count.toLocaleString();
}

/**
 * Language color mapping for the colored dot.
 */
function languageColor(lang: string | null): string {
  switch (lang) {
    case "TypeScript":
      return "bg-[#3178c6]";
    case "JavaScript":
      return "bg-[#f1e05a]";
    case "Python":
      return "bg-[#3572A5]";
    case "Rust":
      return "bg-[#dea584]";
    case "Go":
      return "bg-[#00ADD8]";
    case "Java":
      return "bg-[#b07219]";
    case "C++":
      return "bg-[#f34b7d]";
    case "C":
      return "bg-[#555555]";
    case "Ruby":
      return "bg-[#701516]";
    case "Swift":
      return "bg-[#F05138]";
    case "Kotlin":
      return "bg-[#A97BFF]";
    default:
      return "bg-gray-400";
  }
}

export default function ProjectCard({ repo }: ProjectCardProps) {
  return (
    <Link
      href={`/project/${repo.owner}/${repo.name}`}
      className="group block rounded-lg border border-gray-200 bg-white p-5 transition-all duration-200 hover:shadow-lg hover:-translate-y-0.5 hover:border-[#1677FF]/30"
    >
      {/* Header: Name + Stars */}
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <svg
              className="h-4 w-4 shrink-0 text-gray-400"
              fill="currentColor"
              viewBox="0 0 16 16"
            >
              <path d="M2 2.5A2.5 2.5 0 014.5 0h8.75a.75.75 0 01.75.75v12.5a.75.75 0 01-.75.75h-2.5a.75.75 0 110-1.5h1.75v-2h-8a1 1 0 00-.714 1.7.75.75 0 01-1.072 1.05A2.495 2.495 0 012 11.5v-9zm10.5-1V9h-8c-.356 0-.694.074-1 .208V2.5a1 1 0 011-1h8z" />
            </svg>
            <h3 className="font-semibold text-gray-900 truncate group-hover:text-[#1677FF] transition-colors">
              {repo.owner}/{repo.name}
            </h3>
            {repo.is_new && (
              <span className="inline-flex items-center rounded-full bg-green-50 px-2 py-0.5 text-xs font-medium text-green-700 ring-1 ring-inset ring-green-600/20">
                新建
              </span>
            )}
          </div>
        </div>

        {/* Star count */}
        <span className="inline-flex shrink-0 items-center gap-1 text-sm font-medium text-gray-500">
          <svg
            className="h-4 w-4 text-yellow-500"
            fill="currentColor"
            viewBox="0 0 20 20"
          >
            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
          </svg>
          {formatStars(repo.stargazers_count)}
        </span>
      </div>

      {/* Description */}
      <p className="mt-2 text-sm text-gray-500 line-clamp-2">
        {repo.description || "暂无描述"}
      </p>

      {/* Language + License */}
      <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-gray-500">
        {repo.language && (
          <span className="inline-flex items-center gap-1">
            <span
              className={`inline-block h-3 w-3 rounded-full ${languageColor(repo.language)}`}
            />
            {repo.language}
          </span>
        )}
        {repo.license && (
          <span className="inline-flex items-center gap-1">
            <svg
              className="h-3.5 w-3.5 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M3 6l3 1m0 0l-3 9a5.002 5.002 0 006.001 0M6 7l3 9M6 7l6-2m6 2l3-1m-3 1l-3 9a5.002 5.002 0 006.001 0M18 7l3 9m-3-9l-6-2m0-2v2m0 16V5m0 16H9m3 0h3"
              />
            </svg>
            {repo.license.spdx_id}
          </span>
        )}
      </div>

      {/* Topics */}
      {repo.topics && repo.topics.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {repo.topics.slice(0, 3).map((topic) => (
            <span
              key={topic}
              className="inline-block rounded-full bg-[#f0f6ff] px-2.5 py-0.5 text-xs font-medium text-[#1677FF] transition-colors group-hover:bg-[#e6f0ff]"
            >
              {topic}
            </span>
          ))}
          {repo.topics.length > 3 && (
            <span className="inline-block rounded-full bg-gray-100 px-2.5 py-0.5 text-xs text-gray-500">
              +{repo.topics.length - 3}
            </span>
          )}
        </div>
      )}

      {/* Why Trending */}
      {repo.why_trending && (
        <div className="mt-3 rounded-md bg-amber-50 px-3 py-2">
          <p className="text-xs text-amber-800 line-clamp-2">
            <span className="font-semibold">趋势分析: </span>
            {repo.why_trending}
          </p>
        </div>
      )}
    </Link>
  );
}
