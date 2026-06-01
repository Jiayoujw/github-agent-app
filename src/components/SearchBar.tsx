"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter, useSearchParams } from "next/navigation";

type LanguageOption = {
  label: string;
  value: string; // empty string = All
};

type SinceOption = {
  label: string;
  value: "daily" | "weekly" | "monthly";
};

const LANGUAGES: LanguageOption[] = [
  { label: "全部语言", value: "" },
  { label: "TypeScript", value: "TypeScript" },
  { label: "Python", value: "Python" },
  { label: "Rust", value: "Rust" },
  { label: "Go", value: "Go" },
  { label: "AI", value: "ai" },
];

const SINCE_OPTIONS: SinceOption[] = [
  { label: "今日", value: "daily" },
  { label: "本周", value: "weekly" },
  { label: "本月", value: "monthly" },
];

interface SearchBarProps {
  initialLanguage?: string;
  initialTopic?: string;
  initialSince?: "daily" | "weekly" | "monthly";
}

export default function SearchBar({
  initialLanguage = "",
  initialTopic = "",
  initialSince = "weekly",
}: SearchBarProps) {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [language, setLanguage] = useState(initialLanguage);
  const [topic, setTopic] = useState(initialTopic);
  const [since, setSince] = useState(initialSince);

  // Sync local state when URL params change externally (browser back/forward)
  useEffect(() => {
    const langParam = searchParams.get("language") || "";
    const topicParam = searchParams.get("topic") || "";
    const sinceParam = searchParams.get("since") as "daily" | "weekly" | "monthly" | null;
    setLanguage(langParam);
    setTopic(topicParam);
    setSince(sinceParam || "weekly");
  }, [searchParams]);

  const updateSearchParams = useCallback(
    (newLanguage: string, newTopic: string, newSince: string) => {
      const params = new URLSearchParams();
      if (newLanguage) params.set("language", newLanguage);
      if (newTopic) params.set("topic", newTopic);
      if (newSince && newSince !== "weekly") params.set("since", newSince);
      const queryString = params.toString();
      router.push(queryString ? `/?${queryString}` : "/");
    },
    [router]
  );

  // Debounced update for topic input
  useEffect(() => {
    const timer = setTimeout(() => {
      updateSearchParams(language, topic, since);
    }, 300);
    return () => clearTimeout(timer);
  }, [language, topic, since, updateSearchParams]);

  const handleSearch = () => {
    updateSearchParams(language, topic, since);
  };

  return (
    <div className="flex flex-wrap items-center gap-3">
      {/* Language Dropdown */}
      <div className="relative">
        <select
          value={language}
          onChange={(e) => setLanguage(e.target.value)}
          className="appearance-none rounded-md border border-gray-300 bg-white px-4 py-2 pr-10 text-sm font-medium text-gray-700 shadow-sm transition-colors hover:border-gray-400 focus:border-[#1677FF] focus:outline-none focus:ring-2 focus:ring-[#1677FF]/20"
        >
          {LANGUAGES.map((lang) => (
            <option key={lang.value} value={lang.value}>
              {lang.label}
            </option>
          ))}
        </select>
        <svg
          className="pointer-events-none absolute right-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M19 9l-7 7-7-7"
          />
        </svg>
      </div>

      {/* Topic Input */}
      <div className="relative flex-1 min-w-[200px]">
        <input
          type="text"
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          placeholder="输入话题标签，如: machine-learning"
          className="w-full rounded-md border border-gray-300 bg-white px-4 py-2 text-sm text-gray-700 shadow-sm placeholder:text-gray-400 transition-colors hover:border-gray-400 focus:border-[#1677FF] focus:outline-none focus:ring-2 focus:ring-[#1677FF]/20"
        />
        {topic && (
          <button
            onClick={() => setTopic("")}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
            aria-label="清除话题"
          >
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        )}
      </div>

      {/* Since / Time Range */}
      <div className="flex rounded-md border border-gray-300 bg-white shadow-sm">
        {SINCE_OPTIONS.map((opt) => (
          <button
            key={opt.value}
            onClick={() => setSince(opt.value)}
            className={`px-3 py-2 text-sm font-medium transition-colors first:rounded-l-md last:rounded-r-md ${
              since === opt.value
                ? "bg-[#1677FF] text-white"
                : "text-gray-600 hover:bg-gray-100"
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      {/* Search Button */}
      <button
        onClick={handleSearch}
        className="inline-flex items-center gap-1.5 rounded-md bg-[#1677FF] px-4 py-2 text-sm font-medium text-white shadow-sm transition-colors hover:bg-[#1668e0] active:bg-[#1559cc]"
      >
        <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
          />
        </svg>
        搜索
      </button>
    </div>
  );
}
