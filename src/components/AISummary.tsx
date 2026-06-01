'use client';

import { useState } from 'react';
import {
  Sparkles,
  Check,
  X,
  RefreshCw,
  Code,
  Copy,
} from 'lucide-react';
import type { AISummary } from '@/types';

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

interface AISummaryProps {
  summary: AISummary;
  loading: boolean;
  owner: string;
  name: string;
}

// ---------------------------------------------------------------------------
// CopyButton inline component
// ---------------------------------------------------------------------------

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      textarea.style.position = 'fixed';
      textarea.style.opacity = '0';
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  return (
    <button
      onClick={handleCopy}
      className="inline-flex items-center gap-1.5 rounded-md border border-border px-2.5 py-1 text-xs font-medium text-muted hover:text-text hover:bg-accent transition-colors duration-200 focus:ring-2 focus:ring-primary/50 cursor-pointer"
    >
      <Copy className="h-3.5 w-3.5" />
      {copied ? 'Copied' : 'Copy'}
    </button>
  );
}

// ---------------------------------------------------------------------------
// Shimmer skeleton for loading state
// ---------------------------------------------------------------------------

function ShimmerBlock({ height = 'h-4', width = 'w-full', rounded = 'rounded' }: {
  height?: string;
  width?: string;
  rounded?: string;
}) {
  return <div className={`${height} ${width} ${rounded} skeleton-shimmer`} />;
}

function LoadingSkeleton() {
  return (
    <div className="card-dark p-6 rounded-xl animate-fade-in-up">
      {/* Title shimmer */}
      <div className="flex items-center justify-between mb-4">
        <ShimmerBlock height="h-7" width="w-2/5" rounded="rounded-lg" />
        <ShimmerBlock height="h-8" width="w-24" rounded="rounded-lg" />
      </div>

      {/* One-liner shimmer */}
      <ShimmerBlock height="h-6" width="w-4/5" rounded="rounded-lg" />

      {/* Core features shimmer */}
      <div className="mt-4 space-y-2.5">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="flex items-center gap-3">
            <div className="h-5 w-5 rounded-full skeleton-shimmer shrink-0" />
            <ShimmerBlock height="h-4" width={i === 4 ? 'w-3/4' : 'w-full'} />
          </div>
        ))}
      </div>

      {/* Tech stack shimmer */}
      <div className="mt-4 flex gap-2">
        {[1, 2, 3].map((i) => (
          <ShimmerBlock key={i} height="h-6" width="w-16" rounded="rounded-full" />
        ))}
      </div>

      {/* Suitable / Not suitable shimmer */}
      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="rounded-lg border border-success/20 bg-success/5 p-3 space-y-2">
          <ShimmerBlock height="h-4" width="w-20" />
          {[1, 2, 3].map((i) => <ShimmerBlock key={i} height="h-3" width="w-full" />)}
        </div>
        <div className="rounded-lg border border-danger/20 bg-danger/5 p-3 space-y-2">
          <ShimmerBlock height="h-4" width="w-20" />
          {[1, 2, 3].map((i) => <ShimmerBlock key={i} height="h-3" width="w-full" />)}
        </div>
      </div>

      {/* Maturity score shimmer */}
      <div className="mt-4">
        <ShimmerBlock height="h-3" width="w-full" />
      </div>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Main component
// ---------------------------------------------------------------------------

export default function AISummaryCard({ summary, loading, owner, name }: AISummaryProps) {
  const [regenerating, setRegenerating] = useState(false);

  async function handleRegenerate() {
    setRegenerating(true);
    try {
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ owner, repo: name }),
      });
      if (res.ok) {
        window.location.reload();
      }
    } catch {
      // Silently fail — keep existing data displayed
    } finally {
      setRegenerating(false);
    }
  }

  // ---- Loading state --------------------------------------------------------
  if (loading || regenerating) {
    return <LoadingSkeleton />;
  }

  // ---- Loaded state ---------------------------------------------------------
  return (
    <div className="card-dark p-6 rounded-xl animate-fade-in-up">
      {/* Title bar */}
      <div className="mb-4 flex items-start justify-between">
        <h2 className="flex items-center gap-2 text-lg font-semibold text-text">
          <Sparkles className="h-5 w-5 text-primary" />
          AI Summary
        </h2>
        <button
          onClick={handleRegenerate}
          disabled={regenerating}
          className="inline-flex items-center gap-1.5 rounded-lg border border-border px-3 py-1.5 text-sm text-muted hover:text-text hover:bg-accent transition-colors duration-200 focus:ring-2 focus:ring-primary/50 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <RefreshCw className={`h-4 w-4 ${regenerating ? 'animate-spin' : ''}`} />
          Regenerate
        </button>
      </div>

      {/* One-liner */}
      <p className="mb-5 text-lg font-medium leading-relaxed text-text">
        {summary.one_liner}
      </p>

      {/* Core features */}
      {summary.core_features.length > 0 && (
        <div className="mb-4">
          <h3 className="mb-2 text-sm font-semibold text-muted uppercase tracking-wide">
            Core Features
          </h3>
          <ul className="space-y-2">
            {summary.core_features.map((feature, i) => (
              <li key={i} className="flex items-start gap-2.5 text-sm text-text">
                <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-success/15 text-success">
                  <Check className="h-3.5 w-3.5" />
                </span>
                <span>{feature}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Tech stack */}
      {summary.tech_stack.length > 0 && (
        <div className="mb-4">
          <h3 className="mb-2 text-sm font-semibold text-muted uppercase tracking-wide">
            Tech Stack
          </h3>
          <div className="flex flex-wrap gap-2">
            {summary.tech_stack.map((tech) => (
              <span
                key={tech}
                className="rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary border border-primary/20"
              >
                {tech}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Suitable / Not suitable columns */}
      <div className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
        {summary.suitable_for.length > 0 && (
          <div className="rounded-lg border border-success/30 bg-success/5 p-3">
            <h3 className="mb-1.5 text-xs font-semibold text-success">Suitable For</h3>
            <ul className="space-y-1">
              {summary.suitable_for.map((s, i) => (
                <li key={i} className="flex items-start gap-1.5 text-xs text-success/90">
                  <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-success" />
                  {s}
                </li>
              ))}
            </ul>
          </div>
        )}
        {summary.not_suitable_for.length > 0 && (
          <div className="rounded-lg border border-danger/30 bg-danger/5 p-3">
            <h3 className="mb-1.5 text-xs font-semibold text-danger">Not Suitable For</h3>
            <ul className="space-y-1">
              {summary.not_suitable_for.map((s, i) => (
                <li key={i} className="flex items-start gap-1.5 text-xs text-danger/90">
                  <X className="mt-0.5 h-3.5 w-3.5 shrink-0 text-danger" />
                  {s}
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Maturity score */}
      <div className="mb-4">
        <div className="mb-1 flex items-center justify-between text-xs">
          <span className="text-muted">Maturity Score</span>
          <span className="font-semibold text-text">{summary.maturity_score}/100</span>
        </div>
        <div className="h-2 overflow-hidden rounded-full bg-accent">
          <div
            className="h-full rounded-full bg-gradient-to-r from-primary to-success transition-all duration-500 ease-out"
            style={{ width: `${Math.min(100, Math.max(0, summary.maturity_score))}%` }}
          />
        </div>
      </div>

      {/* Quick start */}
      {summary.quick_start && (
        <div>
          <div className="flex items-center justify-between mb-2">
            <h3 className="flex items-center gap-2 text-sm font-semibold text-muted">
              <Code className="h-4 w-4 text-primary" />
              Quick Start
            </h3>
            <CopyButton text={summary.quick_start} />
          </div>
          <pre className="overflow-x-auto rounded-lg bg-bg p-4 text-sm leading-relaxed text-success border border-border font-mono">
            <code>{summary.quick_start}</code>
          </pre>
        </div>
      )}
    </div>
  );
}
